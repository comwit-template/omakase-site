import { addDays, daysBetween, weekday, type Day } from '@/lib/booking'
import { partsOn, type Counter, type SittingInput } from '@/lib/counter'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 날짜로 계산한 무늬라서 언제 열어도 빈자리와 찬 자리가 섞여 있고,
 * 같은 날은 내일 다시 봐도 같은 모습이다. 한 주에 하루는 모두 찬 날(마감)이 있다.
 */
const MONDAY = '2024-01-01'
/** 다 차는 요일. 다섯 주마다 되풀이한다. 1 은 월요일. */
const FULL = [6, 4, 3, 5, 2]
/** 함께 온 사람끼리 묶은 자리. 여덟 자리를 기준으로 적고 가게의 자리 수에 맞춰 자른다. */
const GROUPS = [[[1, 2], [6, 7, 8]], [[3, 4]], [[1, 2, 3, 4], [7]], [[2, 3], [8]], [[1], [4, 5]], [[5, 6], [7, 8], [1]], [[3, 4], [5, 6]]]

const mondayOf = (day: Day) => addDays(day, -((weekday(day) + 6) % 7))
type Part = Pick<SittingInput, 'week'>

/** 그 주에 다 차는 날. 쉬는 날과 겹치면 하루씩 앞당긴다. */
export function fullDay(counter: Pick<Counter, 'closures'>, sittings: Part[], day: Day): Day | null {
  const monday = mondayOf(day)
  const wanted = FULL[((daysBetween(MONDAY, monday) / 7) % FULL.length + FULL.length) % FULL.length] - 1
  for (let offset = wanted; offset >= 0; offset--) if (partsOn(counter, sittings, addDays(monday, offset)).length) return addDays(monday, offset)
  return null
}

/** 그날 그 부에 앉은 팀마다의 자리 */
export function sampleGroups(counter: Pick<Counter, 'closures' | 'seats'>, sittings: Part[], index: number, day: Day): number[][] {
  const { count } = counter.seats
  if (fullDay(counter, sittings, day) === day) {
    const seats = Array.from({ length: count }, (_, seat) => seat + 1)
    return Array.from({ length: Math.ceil(count / 2) }, (_, pair) => seats.slice(pair * 2, pair * 2 + 2))
  }
  const turn = daysBetween(MONDAY, day) * 2 + index * 3
  return GROUPS[((turn % GROUPS.length) + GROUPS.length) % GROUPS.length].map((group) => group.filter((seat) => seat <= count)).filter((group) => group.length)
}
