import { addDays, daysFrom, kstNow, weekday, type Day } from '../../../src/lib/booking'
import { closureOn, isFixed, partsOn, quote, readAvoid, type BookingStatus } from '../../../src/lib/counter'
import { sampleData, sampleGroups } from '../../../src/lib/sample-counter'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminDay, AdminSeat } from '../../../src/services/admin/api/calendar'
import type { AdminCounterAPI } from '../../../src/services/admin/api/counter'
import type { AdminSitting } from '../../../src/services/admin/api/sitting'

type CounterContent = Awaited<ReturnType<AdminCounterAPI['find']>>
type Block = { id: string; sittingId: string; day: Day; seats: number[]; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['생일이라 마지막에 초 하나만 꽂아도 될까요? 초는 가져갈게요.', '', '', '왼손잡이예요. 왼쪽 끝이면 좋겠어요.', '', '']
const OCCASIONS = ['생일', '기념일', '손님 대접', '그냥 저녁']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 자리와 값은 손님 화면과 같은 규칙으로 정한다. */
function make() {
  const now = kstNow()
  const { counter } = sampleData
  const { course } = counter
  const sittings: AdminSitting[] = sampleData.sittings.map(({ slug, ...sitting }) => ({ ...structuredClone(sitting), id: slug }))
  const open = course.ingredients.filter(({ id }) => !isFixed(course, id)).map(({ id }) => id)
  const bookings: AdminBooking[] = []
  for (const day of daysFrom(addDays(now.day, -8), addDays(now.day, 40)))
    for (const sitting of partsOn(counter, sittings, day))
      for (const seats of sampleGroups(counter, sittings, sittings.indexOf(sitting), day)) {
        const count = bookings.length
        const passed = day < now.day || (day === now.day && sitting.startsAt + sitting.minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        const avoid = count % 3 === 1 ? { [seats[0]]: [open[count % open.length]], ...(seats[1] ? { [seats[1]]: count % 2 ? [] : [open[(count + 2) % open.length]] } : {}) } : {}
        bookings.push({
          id: `b${count}`, code: `P${String((count % 90) + 10)}K-CDR${2 + (count % 8)}`, sittingId: sitting.id, sittingName: sitting.name,
          day, start: sitting.startsAt, minutes: sitting.minutes, seats, avoid: readAvoid(course, avoid, seats), ...quote(course, seats.length), refunds: course.refunds,
          name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '특별한 날인가요?', value: OCCASIONS[count % OCCASIONS.length] }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  const content: CounterContent = structuredClone({ counter, questions: sampleData.questions })
  return { now, sittings, blocks: [] as Block[], bookings, content }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function dayOf(day: Day): AdminDay {
  const { counter } = data.content
  const closure = closureOn(counter, day)
  return {
    day,
    closure,
    parts: data.sittings.map(({ id, name, startsAt, active, week }) => {
      const booked = data.bookings
        .filter((item) => item.sittingId === id && item.day === day && item.status !== 'cancelled')
        .flatMap((item) => item.seats.map((seat): AdminSeat => ({ seat, block: null, booking: { id: item.id, name: item.name, status: item.status, avoid: item.avoid.find((one) => one.seat === seat)?.names ?? [] } })))
      const blocked = data.blocks
        .filter((item) => item.sittingId === id && item.day === day)
        .flatMap((item) => item.seats.map((seat): AdminSeat => ({ seat, booking: null, block: { id: item.id, reason: item.reason } })))
      return { id, name, startsAt, active, open: active && closure === null && week[weekday(day)], seats: [...booked, ...blocked].sort((a, b) => a.seat - b.seat) }
    }),
  }
}
