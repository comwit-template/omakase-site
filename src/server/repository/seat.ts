import 'server-only'
import { and, eq, gte, inArray, lt } from 'drizzle-orm'
import { getDb } from '@/server/db'
import { bookings, seatBlocks, takenSeats } from '@/server/db/schema'
import { uuid } from './id'

/** 찬 자리. 누가 찼는지도 함께 주므로 손님 화면에는 그대로 내보내지 않는다. to 는 들어가지 않는다. */
export async function findTaken(from: string, to: string) {
  const db = await getDb()
  return db
    .select({
      day: takenSeats.day,
      sittingId: takenSeats.sittingId,
      seat: takenSeats.seat,
      bookingId: takenSeats.bookingId,
      blockId: takenSeats.blockId,
      reason: seatBlocks.reason,
      booking: { name: bookings.name, status: bookings.status, avoid: bookings.avoid },
    })
    .from(takenSeats)
    .leftJoin(bookings, eq(bookings.id, takenSeats.bookingId))
    .leftJoin(seatBlocks, eq(seatBlocks.id, takenSeats.blockId))
    .where(and(gte(takenSeats.day, from), lt(takenSeats.day, to)))
}

/**
 * 고른 날마다 같은 자리를 막는다. 날마다 한 줄과 그 자리들을 같은 묶음으로 저장한다.
 * 이미 예약되거나 막힌 자리가 하나라도 있으면 아무것도 저장하지 않고 false.
 */
export async function block({ sittingId, days, seats, reason }: { sittingId: string; days: string[]; seats: number[]; reason: string }): Promise<boolean> {
  const db = await getDb()
  const createdAt = new Date()
  const blocks = days.map((day) => ({ id: uuid(), sittingId, day, reason, createdAt }))
  const rows = blocks.flatMap(({ id, day }) => seats.map((seat) => ({ day, sittingId, seat, blockId: id })))
  try {
    await db.batch([db.insert(seatBlocks).values(blocks), db.insert(takenSeats).values(rows)])
    return true
  } catch (error) {
    if (await isTaken(sittingId, days, seats)) return false
    throw error
  }
}

/** 막은 자리를 연다. 예약된 자리는 건드리지 않는다. */
export async function unblock(ids: string[]): Promise<void> {
  const db = await getDb()
  await db.batch([
    db.delete(takenSeats).where(inArray(takenSeats.blockId, ids)),
    db.delete(seatBlocks).where(inArray(seatBlocks.id, ids)),
  ])
}

/** 저장이 막힌 까닭이 겹침인지 본다. 드라이버마다 오류 모양이 달라 표를 직접 확인한다. */
export async function isTaken(sittingId: string, days: string[], seats: number[]): Promise<boolean> {
  const db = await getDb()
  const found = await db
    .select({ seat: takenSeats.seat })
    .from(takenSeats)
    .where(and(inArray(takenSeats.day, days), eq(takenSeats.sittingId, sittingId), inArray(takenSeats.seat, seats)))
    .limit(1)
  return found.length > 0
}
