import type { z } from 'zod'
import type { Day, Minute, Now } from '@/lib/booking'
import type * as schema from './schema'

export type Counter = z.infer<typeof schema.counterSchema>
export type Course = Counter['course']
export type Step = z.infer<typeof schema.stepSchema>
export type Ingredient = z.infer<typeof schema.ingredientSchema>
export type SittingInput = z.infer<typeof schema.sittingSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 부 */
export type Sitting = Omit<SittingInput, 'active'> & { id: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 양이 적어 한 번에 읽는다. */
export type CounterView = { counter: Counter; sittings: Sitting[]; questions: Question[] }

/** 예약을 받는 기간의 찬 자리. 누가 예약했는지는 담지 않는다. until 은 받는 마지막 날의 다음 날이다. */
export type SeatCalendar = { now: Now; until: Day; taken: Record<string, number[]> }

/** 값 내역 한 줄. 예약에 그대로 남겨 나중에 값이 바뀌어도 그때의 값을 보여 준다. */
export type QuoteLine = { label: string; detail: string; amount: number }
export type Quote = { lines: QuoteLine[]; total: number; deposit: number }

/** 한 자리의 못 먹는 재료와 그래서 바뀌는 코스. 주방장이 보는 그대로 예약에 남긴다. */
export type SeatAvoid = { seat: number; names: string[]; changes: { step: string; to: string }[] }

export type Booking = {
  id: string
  code: string
  sittingId: string
  sittingName: string
  day: Day
  start: Minute
  minutes: number
  seats: number[]
  avoid: SeatAvoid[]
  lines: QuoteLine[]
  total: number
  deposit: number
  /** 동의한 취소 기준. 나중에 기준을 바꿔도 이 예약에는 그때의 기준을 쓴다. */
  refunds: Course['refunds']
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
