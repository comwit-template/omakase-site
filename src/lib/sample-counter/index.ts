import { bookableUntil, daysFrom, formatPhone, kstNow } from '@/lib/booking'
import {
  avoidProblem, bookingCode, bookingSchema, partKey, partsOn, quote, readAnswers, readAvoid, readCode, seatProblem, type Booking, type SeatCalendar, type Sitting,
} from '@/lib/counter'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { CounterAPI } from '@/services/app/api/counter'
import { counter, questions, sittings as items } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleGroups } from './occupancy'

const sittings: Sitting[] = items.filter(({ active }) => active).map(({ active: _active, slug, ...sitting }) => ({ ...sitting, id: slug }))

/** 테스트, 스토리, `pnpm seed:counter` 가 함께 쓰는 견본 내용 */
export const sampleData = { counter, sittings: items, questions }

export const sampleCounterApi: CounterAPI = {
  find: async () => structuredClone({ counter, sittings, questions }),
}

export function sampleCalendar(at = new Date()): SeatCalendar {
  const now = kstNow(at)
  const until = bookableUntil(now.day, counter.booking.months)
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const taken: SeatCalendar['taken'] = {}
  for (const day of daysFrom(now.day, until))
    for (const { id } of partsOn(counter, sittings, day)) {
      const index = sittings.findIndex((sitting) => sitting.id === id)
      const seats = [...sampleGroups(counter, sittings, index, day), ...mine.filter((booking) => booking.day === day && booking.sittingId === id).map((booking) => booking.seats)].flat()
      if (seats.length) taken[partKey(day, id)] = [...new Set(seats)].sort((a, b) => a - b)
    }
  return { now, until, taken }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙과 총액은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { sittingId, day, seats, avoid, total, deposit, name, phone, memo, answers } = parsed.data
    const { course } = counter
    const problem = seatProblem(counter, sittings, sampleCalendar(), { day, sittingId, seats }) ?? avoidProblem(course, avoid, seats)
    if (problem) throw new Error(problem)
    const price = quote(course, seats.length)
    if (price.total !== total || price.deposit !== deposit) throw new Error('그 사이 값이 바뀌었어요. 화면을 새로 열어 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const sitting = sittings.find(({ id }) => id === sittingId)!
    const booking: Booking = {
      ...price, id: code, code, sittingId, sittingName: sitting.name, day, start: sitting.startsAt, minutes: sitting.minutes, seats,
      avoid: readAvoid(course, avoid, seats), refunds: course.refunds, name, phone, memo,
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleGroups } from './occupancy'
