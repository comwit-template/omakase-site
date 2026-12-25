'use client'

import { useSearchParams } from 'next/navigation'
import { isDay, type Day } from '@/lib/booking'
import { isTogether, quote, recommendSeats, seatDays, type CounterView, type SeatCalendar } from '@/lib/counter'

export const STEPS = ['seat', 'avoid', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { seat: '자리', avoid: '못 먹는 재료', person: '예약자', confirm: '확인' }

type Change = { day?: Day; part?: string; seats?: number[]; step?: Step }
/** 다른 부나 다른 날의 함께 앉을 자리 */
export type Place = { day: Day; part: string; name: string; seats: number[] }

/**
 * 고르는 중인 자리를 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 자리가 남는다.
 * 이름, 전화번호, 못 먹는 재료 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ counter, sittings }: CounterView, calendar: SeatCalendar | null, answered: boolean) {
  const params = useSearchParams()
  const { seats: map, course } = counter

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const days = calendar ? seatDays(counter, sittings, calendar) : null
  const asked = params.get('day')
  const askedDay = asked && isDay(asked) ? (days?.find((item) => item.day === asked) ?? null) : null
  const today = askedDay ?? days?.find(({ state }) => state === 'open') ?? null
  const part = today?.parts.find(({ sitting }) => sitting.id === params.get('part')) ?? today?.parts.find(({ free }) => free > 0) ?? today?.parts[0] ?? null
  const wanted = [...new Set((params.get('seats') ?? '').split('-').map(Number))].filter((seat) => Number.isInteger(seat) && seat >= 1 && seat <= map.count).sort((a, b) => a - b).slice(0, map.party)
  const isFree = (seat: number) => Boolean(part && !part.late && !part.taken.includes(seat))
  const seats = wanted.filter(isFree)
  /** 다른 화면에서 고르고 온 자리나 막 고른 자리가 그 사이 찼는지 */
  const lost = part ? wanted.filter((seat) => !isFree(seat)) : []
  const price = quote(course, seats.length)
  const together = isTogether(map, seats)

  /** 그날 그 부에서 함께 앉을 자리 */
  const suggest = (people: number): number[] | null => (part && !part.late ? recommendSeats(map, part.taken, people) : null)
  /** 이날부터 가장 가까운, 함께 앉을 수 있는 다른 부 */
  function elsewhere(people: number): Place | null {
    for (const item of days ?? []) {
      if (!today || item.day < today.day) continue
      for (const { sitting, taken, late } of item.parts) {
        if (late || (item.day === today.day && sitting.id === part?.sitting.id)) continue
        const found = recommendSeats(map, taken, people)
        if (found) return { day: item.day, part: sitting.id, name: sitting.name, seats: found }
      }
    }
    return null
  }

  // 못 먹는 재료는 주소에 남지 않는다. 새로 고쳤으면 다시 확인하고 지나가게 한다.
  const reachable = !seats.length ? 0 : answered ? STEPS.length - 1 : 1
  const step = STEPS[Math.min(Math.max(0, STEPS.indexOf((params.get('step') ?? 'seat') as Step)), reachable)]

  function go({ seats: next, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const query = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(change)) if (value !== undefined) query.set(key, value)
    if (next) {
      if (next.length) query.set('seats', next.join('-'))
      else query.delete('seats')
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${query}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { days, today, part, seats, lost, price, together, step, suggest, elsewhere, go }
}
export type Draft = ReturnType<typeof useDraft>
