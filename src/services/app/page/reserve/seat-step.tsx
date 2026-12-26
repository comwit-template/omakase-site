'use client'

import { useState } from 'react'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { DAY_NOTE, seatCount, seatLabel, type Counter } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, DayCalendar, pageTitle, SeatRail } from '@/services/app/_components'
import type { Draft } from './use-draft'

const PEOPLE = ['', '혼자', '두 분', '세 분', '네 분', '다섯 분', '여섯 분', '일곱 분', '여덟 분']
const picked = 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background'

/** 날짜 → 부 → 몇 분 → 자리. 몇 분인지 누르면 떨어지지 않는 자리를 먼저 놓아 주고, 받침을 눌러 바꾼다. */
export function SeatStep({ counter, draft }: { counter: Counter; draft: Draft }) {
  const { days, today, part, seats, lost, together, suggest, elsewhere, go } = draft
  const { count, party, notes } = counter.seats
  const [full, setFull] = useState(false)
  /** 함께 앉을 자리가 없던 인원 */
  const [short, setShort] = useState<number | null>(null)
  const place = short ? elsewhere(short) : null
  const clear = () => {
    setFull(false)
    setShort(null)
  }

  function pickPeople(people: number) {
    clear()
    const found = suggest(people)
    if (found) go({ day: today!.day, part: part!.sitting.id, seats: found })
    else setShort(people)
  }
  function toggle(seat: number) {
    setShort(null)
    const more = !seats.includes(seat)
    if (more && seats.length >= party) return setFull(true)
    setFull(false)
    go({ day: today!.day, part: part!.sitting.id, seats: more ? [...seats, seat].sort((a, b) => a - b) : seats.filter((other) => other !== seat) })
  }
  /** 같은 설명은 한 번만 적는다. */
  const about = Map.groupBy(notes.filter(({ seat }) => seats.includes(seat)), ({ text }) => text)

  return (
    <div className={cn(container, 'grid gap-x-14 gap-y-10 pt-5 md:pt-8 lg:grid-cols-[23rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]')}>
      <div>
        <h1 className={pageTitle}>날짜와 자리 선택</h1>
        <div className="mt-6">
          {days ? <DayCalendar days={days} value={today?.day ?? null} onChange={(day) => { clear(); go({ day, seats: [] }) }} /> : <Skeleton className="h-[20rem] w-full" />}
        </div>
      </div>
      <div>
        {today && part ? (
          <>
            <div className="grid gap-x-8 gap-y-7 xl:grid-cols-[1fr_auto]">
              <div>
                <h2 className="text-title-md font-medium">{dayLabel(today.day)}</h2>
                <div role="radiogroup" aria-label="부" className="mt-3 grid grid-cols-2 gap-2">
                  {today.parts.map(({ sitting, free, late }) => {
                    const on = sitting.id === part.sitting.id
                    return (
                      <Button key={sitting.id} type="button" variant="outline" role="radio" aria-checked={on} onClick={() => { clear(); go({ day: today.day, part: sitting.id, seats: [] }) }} className={cn('h-auto flex-col items-start gap-0.5 bg-transparent px-4 py-3', on && picked)}>
                        <span className="text-body font-medium tabular-nums">{sitting.name} {clock(sitting.startsAt)}</span>
                        <span className={cn('text-label font-normal', !on && 'text-muted-foreground')}>{late ? '예약 마감' : free ? `빈자리 ${free}석` : '만석'}</span>
                      </Button>
                    )
                  })}
                </div>
              </div>
              <div>
                <h2 className="text-title-md font-medium">몇 분이세요?</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Array.from({ length: party }, (_, index) => index + 1).map((people) => (
                    <Button key={people} type="button" variant="outline" disabled={!part.free} aria-pressed={seats.length === people} onClick={() => pickPeople(people)} className={cn('h-12 bg-transparent px-4 text-body font-normal sm:px-5 xl:h-17.5', seats.length === people && picked)}>{PEOPLE[people] ?? `${people}분`}</Button>
                  ))}
                </div>
              </div>
            </div>
            <div aria-live="polite" className="mt-5 min-h-7 text-body text-pretty text-soft-foreground">
              {short ? (
                <>
                  <p>{seatCount(short)}가 나란히 남아 있지 않습니다.</p>
                  {place ? <Button type="button" variant="outline" className="mt-3 h-auto min-h-12 bg-transparent px-4 py-2 text-left text-body font-normal whitespace-normal" onClick={() => { clear(); go({ day: place.day, part: place.part, seats: place.seats }) }}>{dayLabel(place.day)} {place.name} · {seatLabel(place.seats)} 선택</Button> : null}
                </>
              ) : full ? `온라인 예약은 최대 ${party}명까지 가능합니다. 더 많은 인원은 ${counter.contact.phone}로 문의해 주세요.`
                : lost.length ? `${seatLabel(lost)}은 현재 예약할 수 없습니다. 다른 자리를 골라 주세요.`
                : !seats.length ? '인원을 선택하면 나란히 앉을 자리를 추천합니다. 원하는 자리를 직접 고를 수도 있습니다.'
                : !together ? '서로 떨어진 자리입니다. 나란히 앉으려면 인원을 다시 선택해 주세요.'
                : [...about].map(([text, list]) => `${seatLabel(list.map(({ seat }) => seat))}: ${text}`).join(', ')}
            </div>
          </>
        ) : days ? <p className="text-body text-muted-foreground">{today ? `${dayLabel(today.day)} · ${DAY_NOTE[today.state]}. 다른 날을 선택해 주세요.` : '현재 예약 가능한 날짜가 없습니다.'}</p> : null}
        <section aria-label="자리 고르기" className="wood mt-4 max-lg:-mx-5 max-lg:sm:-mx-10">
          <div className="px-5 pt-6 pb-5 sm:px-10 md:px-4 lg:pt-8">
            <SeatRail key={`${today?.day}${part?.sitting.id}`} seats={counter.seats} taken={part ? (part.late ? Array.from({ length: count }, (_, index) => index + 1) : part.taken) : null} picked={seats} onPick={toggle} notes className="step-rail" />
          </div>
        </section>
        <p className="mt-3 text-label text-muted-foreground">젓가락은 빈자리, 초밥은 선택한 자리입니다.</p>
      </div>
    </div>
  )
}
