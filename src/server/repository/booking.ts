import 'server-only'
import { and, asc, count, desc, eq, exists, gte, inArray, like, or } from 'drizzle-orm'
import type { BookingStatus } from '@/lib/counter'
import { getDb } from '@/server/db'
import { bookings, takenSeats } from '@/server/db/schema'
import { uuid } from './id'
import { contains, toPage } from './page'
import { isTaken } from './seat'
import type { Pageable, PageRequest } from './types'

export type BookingRow = typeof bookings.$inferSelect
export type NewBooking = Omit<BookingRow, 'id' | 'status' | 'note' | 'consentedAt' | 'healthConsentedAt' | 'createdAt' | 'updatedAt'> & { healthAgreed: boolean }

type Place = Pick<BookingRow, 'day' | 'sittingId' | 'seats'>
const seatsOf = ({ seats }: Pick<Place, 'seats'>) => JSON.parse(seats) as number[]
const seatRows = (place: Place, bookingId: string) => seatsOf(place).map((seat) => ({ day: place.day, sittingId: place.sittingId, seat, bookingId }))

/**
 * 예약과 그 자리들을 한 묶음으로 저장한다. 자리가 하나라도 이미 찼으면 전부 되돌리고 null 을 준다.
 * 먼저 비었는지 보고 넣는 방식은 두 요청이 동시에 오면 둘 다 통과하므로 쓰지 않는다.
 */
export async function create({ healthAgreed, ...input }: NewBooking): Promise<string | null> {
  const db = await getDb()
  const now = new Date()
  const id = uuid()
  try {
    await db.batch([
      db.insert(bookings).values({ ...input, id, status: 'requested', consentedAt: now, healthConsentedAt: healthAgreed ? now : null, createdAt: now, updatedAt: now }),
      db.insert(takenSeats).values(seatRows(input, id)),
    ])
    return id
  } catch (error) {
    if (await isTaken(input.sittingId, [input.day], seatsOf(input))) return null
    throw error
  }
}

export async function findById(id: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(bookings).where(eq(bookings.id, id))
  return row ?? null
}

export async function findByCode(code: string, phone: string): Promise<BookingRow | null> {
  const db = await getDb()
  const [row] = await db.select().from(bookings).where(and(eq(bookings.code, code), eq(bookings.phone, phone)))
  return row ?? null
}

export async function findAll(
  filter: { status?: BookingStatus; search?: string },
  { page, limit }: PageRequest,
): Promise<Pageable<BookingRow>> {
  const db = await getDb()
  const word = contains(filter.search)
  const where = and(
    filter.status ? eq(bookings.status, filter.status) : undefined,
    word ? or(like(bookings.name, word), like(bookings.phone, word), like(bookings.code, word.toUpperCase())) : undefined,
  )
  // 신청과 확정은 곧 오실 분부터, 나머지는 최근 것부터 본다.
  const order = filter.status === 'requested' || filter.status === 'confirmed' ? asc : desc
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(bookings)
      .where(where)
      .orderBy(order(bookings.day), order(bookings.startsAt), order(bookings.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ total: count() }).from(bookings).where(where),
  ])
  return toPage(rows, total, { page, limit })
}

export async function countByStatus(): Promise<Record<BookingStatus, number>> {
  const db = await getDb()
  const rows = await db.select({ status: bookings.status, total: count() }).from(bookings).groupBy(bookings.status)
  return {
    requested: 0,
    confirmed: 0,
    cancelled: 0,
    done: 0,
    ...Object.fromEntries(rows.map(({ status, total }) => [status, total])),
  }
}

/** 장난 신청을 막을 때 센다. phone 이 없으면 전체를 센다. */
export async function countSince(since: Date, phone?: string): Promise<number> {
  const db = await getDb()
  const [{ total }] = await db
    .select({ total: count() })
    .from(bookings)
    .where(and(gte(bookings.createdAt, since), phone ? eq(bookings.phone, phone) : undefined))
  return total
}

/**
 * from 상태일 때만 to 로 바꾼다. 그 사이 다른 사람이 바꿨으면 false.
 * 취소하면 자리를 비우고, 취소한 예약을 되살리면 자리를 다시 잡는다. 이미 찬 자리면 'taken'.
 */
export async function setStatus(row: BookingRow, to: BookingStatus): Promise<boolean | 'taken'> {
  const db = await getDb()
  const same = and(eq(bookings.id, row.id), eq(bookings.status, row.status))
  const changed = db.update(bookings).set({ status: to, updatedAt: new Date() }).where(same).returning({ id: bookings.id })

  if (to === 'cancelled') {
    const nowCancelled = db
      .select({ id: bookings.id })
      .from(bookings)
      .where(and(eq(bookings.id, row.id), eq(bookings.status, 'cancelled')))
    const [rows] = await db.batch([
      changed,
      db.delete(takenSeats).where(and(eq(takenSeats.bookingId, row.id), exists(nowCancelled))),
    ])
    return rows.length > 0
  }
  if (row.status === 'cancelled') {
    try {
      const [, rows] = await db.batch([db.insert(takenSeats).values(seatRows(row, row.id)), changed])
      return rows.length > 0
    } catch (error) {
      if (await isTaken(row.sittingId, [row.day], seatsOf(row))) return 'taken'
      throw error
    }
  }
  return (await changed).length > 0
}

export async function setNote(id: string, note: string): Promise<void> {
  const db = await getDb()
  await db.update(bookings).set({ note, updatedAt: new Date() }).where(eq(bookings.id, id))
}

/** 개인정보라 표시만 숨기지 않고 줄을 지운다. 아직 살아 있는 예약은 지우지 않는다. */
export async function remove(id: string): Promise<boolean> {
  const db = await getDb()
  const finished = and(eq(bookings.id, id), inArray(bookings.status, ['cancelled', 'done']))
  const target = db.select({ id: bookings.id }).from(bookings).where(finished)
  const [, rows] = await db.batch([
    // 다녀가신 예약은 자리를 잡고 있으므로 먼저 비운다.
    db.delete(takenSeats).where(inArray(takenSeats.bookingId, target)),
    db.delete(bookings).where(finished).returning({ id: bookings.id }),
  ])
  return rows.length > 0
}

/** 아직 오지 않은 예약의 날짜, 부, 자리. 쉬는 날이나 자리 수를 바꾸기 전에 본다. */
export async function upcoming(today: string, sittingId?: string): Promise<{ day: string; sittingId: string; seats: number[] }[]> {
  const db = await getDb()
  const rows = await db
    .select({ day: bookings.day, sittingId: bookings.sittingId, seats: bookings.seats })
    .from(bookings)
    .where(and(gte(bookings.day, today), inArray(bookings.status, ['requested', 'confirmed']), sittingId ? eq(bookings.sittingId, sittingId) : undefined))
    .orderBy(asc(bookings.day))
  return rows.map((row) => ({ ...row, seats: seatsOf(row) }))
}
