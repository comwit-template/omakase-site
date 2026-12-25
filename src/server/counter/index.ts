import 'server-only'
import { z } from 'zod'
import { bookableUntil, isDay, kstNow, type Day } from '@/lib/booking'
import { counterSchema, partKey, type Booking, type Counter, type SeatCalendar, type Sitting } from '@/lib/counter'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { seatRepository, siteRepository, sittingRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'

export async function readCounter(): Promise<Counter> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('식당 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return counterSchema.parse(JSON.parse(content))
}

/** 손님에게 보이는 부 */
export async function readSittings(): Promise<Sitting[]> {
  const rows = await sittingRepository.findAll({ active: true })
  return rows.map(({ active: _active, ...sitting }) => sitting)
}

/** 예약을 받는 기간의 찬 자리. 번호만 내보내고 이름과 막은 까닭은 뺀다. only 를 주면 그날만 읽는다. */
export async function readCalendar(counter: Counter, only?: Day): Promise<SeatCalendar> {
  const now = kstNow()
  const until = bookableUntil(now.day, counter.booking.months)
  // '~' 는 어떤 날짜보다 뒤라서 그날 하루만 읽는다.
  const rows = await seatRepository.findTaken(only ?? now.day, only ? `${only}~` : until)
  const taken: SeatCalendar['taken'] = {}
  for (const { day, sittingId, seat } of rows) (taken[partKey(day, sittingId)] ??= []).push(seat)
  return { now, until, taken }
}

export function presentBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    code: row.code,
    sittingId: row.sittingId,
    sittingName: row.sittingName,
    day: row.day,
    start: row.startsAt,
    minutes: row.minutes,
    seats: JSON.parse(row.seats) as Booking['seats'],
    avoid: JSON.parse(row.avoid) as Booking['avoid'],
    lines: JSON.parse(row.lines) as Booking['lines'],
    total: row.total,
    deposit: row.deposit,
    refunds: JSON.parse(row.refunds) as Booking['refunds'],
    name: row.name,
    phone: row.phone,
    memo: row.memo,
    answers: JSON.parse(row.answers) as Booking['answers'],
    status: row.status,
    createdLabel: kstDateTime(row.createdAt).slice(0, -3),
  }
}

/** 관리자가 한 번에 고칠 수 있는 날짜 묶음 */
export const dayList = z.array(z.string().refine(isDay)).min(1, '날짜를 골라 주세요.').max(31, '한 번에 31일까지 고칠 수 있어요.')

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function counterAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[counter]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
