'use client'

import { useState } from 'react'
import { seatDays, type CounterView, type SeatCalendar } from '@/lib/counter'
import type { Day } from '@/lib/booking'

/** 첫 화면에 펼친 하루의 한 부. 예약 화면과 같은 `seatDays` 를 쓴다. */
export function useTonight({ counter, sittings }: CounterView, calendar: SeatCalendar | null) {
  const [asked, setAsked] = useState<{ day: Day | null; part: string | null }>({ day: null, part: null })
  const [picked, setPicked] = useState<number[]>([])
  const [full, setFull] = useState(false)
  const days = calendar ? seatDays(counter, sittings, calendar) : null
  // 오늘 받을 자리가 있으면 오늘을, 없으면 가장 가까운 날을 펼친다.
  const at = days ? Math.max(0, days.findIndex(({ day, free }) => (asked.day ? day === asked.day : free > 0))) : -1
  const today = days?.[at] ?? null
  const part = today?.parts.find(({ sitting }) => sitting.id === asked.part) ?? today?.parts.find(({ free }) => free > 0) ?? today?.parts[0] ?? null
  const show = (next: { day: Day; part: string | null }) => {
    setAsked(next)
    setPicked([])
    setFull(false)
  }
  /** 여는 날만 앞뒤로 넘긴다. */
  const next = (step: 1 | -1) => {
    if (!days) return null
    for (let index = at + step; index >= 0 && index < days.length; index += step) if (days[index].state !== 'closed') return days[index].day
    return null
  }
  return {
    today, part, picked, full, isToday: today?.day === calendar?.now.day,
    before: next(-1), after: next(1), show,
    pick(seat: number) {
      const more = !picked.includes(seat)
      if (more && picked.length >= counter.seats.party) return setFull(true)
      setFull(false)
      setPicked(more ? [...picked, seat].sort((a, b) => a - b) : picked.filter((other) => other !== seat))
    },
  }
}
export type Tonight = ReturnType<typeof useTonight>
