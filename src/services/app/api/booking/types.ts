import type { Booking, BookingInput, SeatCalendar } from '@/lib/counter'

export interface BookingAPI {
  /** 예약을 받는 기간의 찬 자리. 번호만 주고 누가 예약했는지는 주지 않는다. */
  calendar: () => Promise<SeatCalendar>
  /** 예약을 신청한다. 식당이 확정하기 전까지는 '신청' 이지만 자리는 바로 잡힌다. */
  create: (input: BookingInput) => Promise<Booking>
  /** 예약번호와 전화번호가 모두 맞을 때만 준다. */
  find: (code: string, phone: string) => Promise<Booking | null>
  /** 아직 확정되지 않은 신청을 신청한 분이 취소한다. */
  cancel: (code: string, phone: string) => Promise<Booking>
}
