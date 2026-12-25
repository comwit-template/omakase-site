import { daysFrom, weekday, type Day } from '@/lib/booking'
import type { Counter, SeatCalendar, Sitting, SittingInput } from './types'

/**
 * 자리의 규칙. 화면, 견본, 서버가 모두 이 파일로 판단한다.
 * 자리는 1번부터 센다. gaps 에 적은 번호와 그 다음 번호 사이는 떨어져 있어 나란한 자리로 보지 않는다.
 */
export type SeatMap = Pick<Counter['seats'], 'count' | 'gaps' | 'party'>

/** 찬 자리를 찾는 열쇠 */
export const partKey = (day: Day, sittingId: string): string => `${day}|${sittingId}`
export const allSeats = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1)

/** 이어서 앉을 수 있는 빈자리 묶음. 찬 자리와 떨어진 곳에서 끊는다. */
export function freeRuns({ count, gaps }: SeatMap, taken: number[]): number[][] {
  const runs: number[][] = []
  let run: number[] = []
  for (const seat of allSeats(count)) {
    if (!taken.includes(seat)) run.push(seat)
    if (taken.includes(seat) || gaps.includes(seat) || seat === count) {
      if (run.length) runs.push(run)
      run = []
    }
  }
  return runs
}

/** 고른 자리가 모두 나란한지 */
export function isTogether({ gaps }: SeatMap, seats: number[]): boolean {
  const sorted = [...seats].sort((a, b) => a - b)
  return sorted.every((seat, index) => index === 0 || (seat === sorted[index - 1] + 1 && !gaps.includes(seat - 1)))
}

/**
 * 함께 앉을 자리를 권한다. 나란한 자리가 없으면 null.
 * 한 자리만 외따로 남기지 않는 곳 → 묶음을 둘로 가르지 않는 곳 → 꼭 맞는 묶음 → 가운데에 가까운 곳 순서로 고른다.
 */
export function recommendSeats(map: SeatMap, taken: number[], people: number): number[] | null {
  const middle = (map.count + 1) / 2
  const options = freeRuns(map, taken).flatMap((run) =>
    Array.from({ length: Math.max(0, run.length - people + 1) }, (_, left) => {
      const right = run.length - people - left
      const seats = run.slice(left, left + people)
      const center = (seats[0] + seats[people - 1]) / 2
      return { seats, score: [Number(left === 1) + Number(right === 1), Number(left > 0 && right > 0), run.length - people, Math.abs(center - middle)] }
    }),
  )
  options.sort((a, b) => a.score.map((value, index) => value - b.score[index]).find((gap) => gap !== 0) ?? a.seats[0] - b.seats[0])
  return options[0]?.seats ?? null
}

/** 그날 쉬는 까닭. 쉬지 않으면 null */
export const closureOn = ({ closures }: Pick<Counter, 'closures'>, day: Day): string | null =>
  closures.find((closure) => closure.day === day || closure.day === day.slice(5))?.name ?? null

/** 그날 여는 부. 쉬는 날이면 비어 있다. */
export const partsOn = <T extends Pick<SittingInput, 'week'>>(counter: Pick<Counter, 'closures'>, sittings: T[], day: Day): T[] =>
  closureOn(counter, day) === null ? sittings.filter(({ week }) => week[weekday(day)]) : []

/** 지금 예약을 받기에 너무 늦었는지 */
export const isLate = ({ booking }: Pick<Counter, 'booking'>, { startsAt }: Pick<Sitting, 'startsAt'>, day: Day, { now }: Pick<SeatCalendar, 'now'>): boolean =>
  day < now.day || (day === now.day && startsAt < now.minute + booking.lead)

export type PartState = { sitting: Sitting; taken: number[]; free: number; late: boolean }
/** open 은 받을 자리가 있음, full 은 열지만 다 참(마감), closed 는 여는 부가 없음(쉼). */
export type SeatDay = { day: Day; state: 'open' | 'full' | 'closed'; parts: PartState[]; free: number }
export const DAY_NOTE: Record<SeatDay['state'], string> = { open: '가능', full: '마감', closed: '쉼' }

/** 첫 화면과 예약 달력이 함께 쓰는 하루하루의 상태. 화면에서 따로 계산하지 않는다. */
export function seatDays(counter: Counter, sittings: Sitting[], calendar: SeatCalendar): SeatDay[] {
  return daysFrom(calendar.now.day, calendar.until).map((day) => {
    const parts = partsOn(counter, sittings, day).map((sitting): PartState => {
      const taken = calendar.taken[partKey(day, sitting.id)] ?? []
      const late = isLate(counter, sitting, day, calendar)
      return { sitting, taken, late, free: late ? 0 : counter.seats.count - taken.length }
    })
    const free = parts.reduce((sum, part) => sum + part.free, 0)
    return { day, parts, free, state: !parts.length ? 'closed' : free ? 'open' : 'full' }
  })
}

/** 그 자리들을 예약할 수 없으면 까닭을, 있으면 null 을 준다. 서버와 견본이 저장하기 전에 본다. */
export function seatProblem(counter: Counter, sittings: Sitting[], calendar: SeatCalendar, { day, sittingId, seats }: { day: Day; sittingId: string; seats: number[] }): string | null {
  if (day < calendar.now.day || day >= calendar.until) return '아직 예약을 받지 않는 날이에요. 다른 날을 골라 주세요.'
  const sitting = partsOn(counter, sittings, day).find(({ id }) => id === sittingId)
  if (!sitting) return '쉬는 날이에요. 다른 날을 골라 주세요.'
  if (isLate(counter, sitting, day, calendar)) return '이미 지났거나 너무 가까운 시각이에요. 다른 날을 골라 주세요.'
  if (seats.length > counter.seats.party) return `한 번에 ${counter.seats.party}명까지 예약할 수 있어요. 더 많은 분이 오시면 전화해 주세요.`
  if (!seats.length || seats.some((seat) => seat > counter.seats.count)) return '앉을 자리를 다시 골라 주세요.'
  const taken = calendar.taken[partKey(day, sittingId)] ?? []
  return seats.some((seat) => taken.includes(seat)) ? '방금 찬 자리예요. 다른 자리를 골라 주세요.' : null
}

/** 3 · 4번 */
export const seatLabel = (seats: number[]): string => `${seats.join(' · ')}번`
const COUNTS = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네']
/** 세 자리 */
export const seatCount = (count: number): string => `${COUNTS[count] ?? count} 자리`
