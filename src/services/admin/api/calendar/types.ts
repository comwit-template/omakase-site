import type { Day, Minute, Now } from '@/lib/booking'
import type { BookingStatus } from '@/lib/counter'

/** 한 자리의 모습. 비었으면 목록에 없다. */
export type AdminSeat = {
  seat: number
  /** 예약한 자리 */
  booking: { id: string; name: string; status: BookingStatus; avoid: string[] } | null
  /** 막은 자리. id 로 다시 연다. */
  block: { id: string; reason: string } | null
}
export type AdminPart = { id: string; name: string; startsAt: Minute; active: boolean; open: boolean; seats: AdminSeat[] }
export type AdminDay = { day: Day; closure: string | null; parts: AdminPart[] }
export type AdminCalendar = { now: Now; count: number; days: AdminDay[] }
export type BlockInput = { sittingId: string; days: Day[]; seats: number[]; reason: string }

export interface AdminCalendarAPI {
  /** from 부터 to 앞까지 하루하루의 부와 자리 */
  find: (from: Day, to: Day) => Promise<AdminCalendar>
  /** 고른 날마다 같은 자리를 막는다. 예약이 하나라도 겹치면 아무 날도 막지 않는다. */
  block: (input: BlockInput) => Promise<void>
  unblock: (ids: string[]) => Promise<void>
}
