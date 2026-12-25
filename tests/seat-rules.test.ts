import { describe, expect, it } from 'vitest'
import {
  avoidProblem, changeLines, counterSchema, freeRuns, isFixed, isTogether, partKey, planCourse, quote, readAvoid, recommendSeats, refundRows, seatDays, seatProblem, type SeatCalendar, type Sitting,
} from '@/lib/counter'
import { addDays } from '@/lib/booking'
import { counterFixture } from './counter-fixture'

const { counter } = counterFixture
const { course } = counter
const map = counter.seats
const sittings: Sitting[] = counterFixture.sittings.map(({ slug, active: _active, ...sitting }) => ({ ...sitting, id: slug }))
/** 목요일 저녁 다섯 시 반 */
const TODAY = '2026-12-24'
const calendar = (taken: SeatCalendar['taken'] = {}, minute = 1050): SeatCalendar => ({ now: { day: TODAY, minute }, until: addDays(TODAY, 30), taken })

describe('떨어지지 않는 자리를 먼저 권한다', () => {
  it('찬 자리와 떨어진 곳에서 묶음을 끊는다', () => {
    expect(freeRuns(map, [3, 6])).toEqual([[1, 2], [4, 5], [7, 8]])
    expect(freeRuns({ ...map, gaps: [4] }, [])).toEqual([[1, 2, 3, 4], [5, 6, 7, 8]])
    expect(freeRuns(map, [1, 2, 3, 4, 5, 6, 7, 8])).toEqual([])
  })
  it('혼자 오면 외딴 한 자리부터 채운다', () => {
    expect(recommendSeats(map, [1, 3, 4], 1)).toEqual([2])
  })
  it('둘이 앉아 옆에 한 자리만 남기지 않는다', () => {
    // 2·3번에 앉으면 1번이, 5·6번에 앉으면 4번이 외따로 남는다.
    expect(recommendSeats(map, [4], 2)).toEqual([5, 6])
    expect(recommendSeats(map, [3, 4, 5], 2)).toEqual([1, 2])
    expect(recommendSeats(map, [], 2)).toEqual([1, 2])
  })
  it('넷은 꼭 맞는 자리에 앉힌다', () => {
    expect(recommendSeats(map, [4], 4)).toEqual([5, 6, 7, 8])
    expect(recommendSeats(map, [], 4)).toEqual([1, 2, 3, 4])
  })
  it('나란한 자리가 없으면 권하지 않는다', () => {
    expect(recommendSeats(map, [2, 4, 6, 8], 2)).toBeNull()
    expect(recommendSeats({ ...map, gaps: [2, 4, 6] }, [], 3)).toBeNull()
  })
  it('어떤 모습이어도 권한 자리는 비어 있고 나란하다', () => {
    for (let bits = 0; bits < 256; bits++) {
      const taken = Array.from({ length: 8 }, (_, index) => index + 1).filter((seat) => bits & (1 << (seat - 1)))
      for (let people = 1; people <= 4; people++) {
        const found = recommendSeats(map, taken, people)
        const possible = freeRuns(map, taken).some((run) => run.length >= people)
        expect(found !== null).toBe(possible)
        if (found) {
          expect(found).toHaveLength(people)
          expect(found.some((seat) => taken.includes(seat))).toBe(false)
          expect(isTogether(map, found)).toBe(true)
        }
      }
    }
  })
  it('떨어진 곳을 사이에 두면 나란한 자리가 아니다', () => {
    expect(isTogether(map, [3, 4])).toBe(true)
    expect(isTogether({ ...map, gaps: [3] }, [3, 4])).toBe(false)
    expect(isTogether(map, [2, 4])).toBe(false)
  })
})

describe('하루의 상태와 받을 수 있는 자리', () => {
  it('남은 자리를 부마다 세고, 늦은 부는 빼고, 다 차면 마감이다', () => {
    const all = [1, 2, 3, 4, 5, 6, 7, 8]
    const next = addDays(TODAY, 1)
    const days = seatDays(counter, sittings, calendar({ [partKey(TODAY, 'late')]: [1, 2, 3], [partKey(next, 'early')]: all, [partKey(next, 'late')]: all }))
    // 오늘 18:00 부는 한 시간 안이라 받지 않는다.
    expect(days[0]).toMatchObject({ state: 'open', free: 5 })
    expect(days[0].parts.map(({ late, free }) => [late, free])).toEqual([[true, 0], [false, 5]])
    expect(days[1]).toMatchObject({ state: 'full', free: 0 })
    expect(days[2]).toMatchObject({ state: 'open', free: 16 })
    expect(days).toHaveLength(30)
  })
  it('쉬는 날과 쉬는 요일에는 부가 없다', () => {
    const rest = { ...counter, closures: [{ day: '12-25', name: '성탄절' }, { day: '2026-12-27', name: '점검' }] }
    const weekdays = sittings.map((sitting) => ({ ...sitting, week: [true, true, true, true, true, true, false] }))
    expect(seatDays(rest, weekdays, calendar()).slice(0, 5).map(({ state }) => state)).toEqual(['open', 'closed', 'closed', 'closed', 'open'])
  })
  it('받을 수 없는 까닭을 말한다', () => {
    const ask = (change: Partial<{ day: string; sittingId: string; seats: number[] }>, taken: SeatCalendar['taken'] = {}) =>
      seatProblem(counter, sittings, calendar(taken), { day: addDays(TODAY, 1), sittingId: 'early', seats: [3, 4], ...change })
    expect(ask({})).toBeNull()
    expect(ask({ day: addDays(TODAY, -1) })).toMatch('아직 예약을 받지 않는')
    expect(ask({ day: addDays(TODAY, 30) })).toMatch('아직 예약을 받지 않는')
    expect(ask({ day: TODAY })).toMatch('너무 가까운')
    expect(ask({ sittingId: 'none' })).toMatch('쉬는 날')
    expect(ask({ seats: [] })).toMatch('다시 골라')
    expect(ask({ seats: [9] })).toMatch('다시 골라')
    expect(ask({ seats: [1, 2, 3, 4, 5] })).toMatch('4명까지')
    expect(ask({}, { [partKey(addDays(TODAY, 1), 'early')]: [4] })).toMatch('방금 찬')
    expect(ask({}, { [partKey(addDays(TODAY, 1), 'late')]: [4] })).toBeNull()
  })
})

describe('못 먹는 재료에 맞춰 코스를 바꾼다', () => {
  const names = (avoid: string[]) => planCourse(course, avoid).map(({ name }) => name)
  it('고르지 않으면 그대로다', () => {
    expect(planCourse(course, []).every(({ state }) => state === 'same')).toBe(true)
  })
  it('대신 내는 것에도 못 먹는 재료가 있으면 그다음 것을 낸다', () => {
    expect(names(['새우'])[0]).toBe('조개초밥')
    expect(names(['새우', '조개'])).toEqual(['오이말이', '흰살초밥', '간장국', '무국'])
  })
  it('빼면 되는 재료는 빼고, 바꾼 것에 들었어도 뺀다', () => {
    expect(names(['와사비'])).toEqual(['새우초밥, 와사비 없이', '흰살초밥, 와사비 없이', '간장국', '조개국'])
    expect(names(['와사비', '새우'])[0]).toBe('조개초밥, 와사비 없이')
    expect(planCourse(course, ['와사비', '새우']).map(({ state }) => state)).toEqual(['swap', 'less', 'same', 'same'])
  })
  it('대신 낼 것이 없는 재료는 고르기 전에 알 수 있고, 예약을 받지 않는다', () => {
    expect(course.ingredients.filter(({ id }) => isFixed(course, id)).map(({ id }) => id)).toEqual(['간장'])
    expect(avoidProblem(course, { 3: ['간장'] }, [3])).toMatch('3번 자리: 간장')
    expect(avoidProblem(course, { 3: ['새우'], 4: [] }, [3, 4])).toBeNull()
  })
  it('고르지 않은 자리나 없는 재료를 보내면 받지 않는다', () => {
    expect(avoidProblem(course, { 5: ['새우'] }, [3])).toMatch('다시 골라')
    expect(avoidProblem(course, { 3: ['우유'] }, [3])).toMatch('다시 골라')
  })
  it('주방장에게는 자리마다 재료와 바뀌는 점만 전한다', () => {
    expect(readAvoid(course, { 4: ['새우'], 3: [] }, [3, 4])).toEqual([{ seat: 4, names: ['새우'], changes: [{ step: '새우초밥', to: '조개초밥' }] }])
    const [{ changes }] = readAvoid(course, { 4: ['새우', '와사비'] }, [4])
    expect(changeLines(changes)).toEqual(['새우초밥 → 조개초밥, 와사비 없이', '와사비 없이: 흰살초밥'])
  })
})

describe('값과 취소 기준', () => {
  it('총액과 예약금은 사람 수만큼이다', () => {
    expect(quote(course, 3)).toMatchObject({ total: 300000, deposit: 90000 })
  })
  it('먼 날부터 당일까지 차례로 적는다', () => {
    expect(refundRows([{ days: 0, percent: 30 }, { days: 1, percent: 10 }, { days: 3, percent: 0 }], 200000)).toEqual([
      { title: '3일 전까지 취소하면', text: '예약금을 모두 돌려드려요.' },
      { title: '하루 전까지 취소하면', text: '총액의 10%(20,000원)를 빼고 돌려드려요.' },
      { title: '당일에 취소하거나 오지 않으면', text: '총액의 30%(60,000원)를 빼고 돌려드려요.' },
    ])
  })
  it('위약금과 예약금은 총액의 40%를 넘길 수 없고, 위약금은 예약금보다 클 수 없다', () => {
    const save = (change: Partial<typeof course>) => counterSchema.safeParse({ ...counter, course: { ...course, ...change } })
    expect(save({}).success).toBe(true)
    expect(save({ deposit: 40000, refunds: [{ days: 0, percent: 40 }] }).success).toBe(true)
    expect(save({ deposit: 40001 }).error?.issues[0].message).toMatch('40%까지')
    expect(save({ deposit: 40000, refunds: [{ days: 0, percent: 41 }] }).error?.issues[0].message).toMatch('40%까지')
    expect(save({ refunds: [{ days: 0, percent: 35 }] }).error?.issues[0].message).toMatch('예약금보다 클 수 없어요')
    expect(save({ refunds: [{ days: 1, percent: 10 }] }).error?.issues[0].message).toMatch('당일')
  })
  it('지운 재료를 쓰는 코스나 없는 자리의 설명은 저장하지 않는다', () => {
    expect(counterSchema.safeParse({ ...counter, course: { ...course, ingredients: course.ingredients.slice(1) } }).success).toBe(false)
    expect(counterSchema.safeParse({ ...counter, seats: { ...map, count: 3 } }).success).toBe(false)
    expect(counterSchema.safeParse({ ...counter, seats: { ...map, gaps: [8] } }).success).toBe(false)
    expect(counterSchema.safeParse({ ...counter, seats: { ...map, notes: [{ seat: 9, text: '없음' }] } }).success).toBe(false)
  })
})
