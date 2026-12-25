'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addMonths, clock, dayLabel, kstToday, monthDays, monthLabel, monthOf, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard } from '@/services/admin/_components'
import { useAdminCalendar, type AdminPart } from '@/services/admin/state/calendar'
import { BlockEditor } from './block-editor'

/** 전화로 받은 예약이나 쉬는 자리를 막는다. 가게가 모두 쉬는 날은 식당 정보에서 정한다. */
export default function AdminSeats() {
  const [month, setMonth] = useState(() => monthOf(kstToday()))
  const [picked, setPicked] = useState<{ sittingId: string | null; days: Day[] }>({ sittingId: null, days: [] })
  const calendar = useAdminCalendar((state) => ({ sheets: state.sheets.load({ from: `${month}-01`, to: `${addMonths(month, 1)}-01` }) }))
  const { data, isError, error } = calendar.sheets
  const sittings = data?.days[0]?.parts ?? []
  const sitting = sittings.find(({ id }) => id === picked.sittingId) ?? sittings[0]
  const partOn = (day: Day) => data?.days.find((item) => item.day === day)?.parts.find(({ id }) => id === sitting?.id)
  const clear = () => setPicked((now) => ({ ...now, days: [] }))
  const move = (count: number) => {
    setMonth(addMonths(month, count))
    clear()
  }
  const toggle = (day: Day) => setPicked((now) => ({ ...now, days: now.days.includes(day) ? now.days.filter((other) => other !== day) : [...now.days, day].sort() }))

  return (
    <AdminPage width="6xl">
      <AdminPageHeader title="자리 막기" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data && sitting ? (
        <>
          <SegmentedControl aria-label="부" size="md" options={sittings.map(({ id, name, startsAt, active }) => ({ value: id, label: `${name} ${clock(startsAt)}${active ? '' : ' (숨김)'}` }))} value={sitting.id} onValueChange={(sittingId) => setPicked({ sittingId, days: [] })} />
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
            <section className={cn(adminCard, 'p-4 sm:p-6')}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-lg">{monthLabel(month)}</h2>
                <div className="flex">
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(-1)} aria-label="앞 달"><ChevronLeftIcon className="size-5" /></Button>
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(1)} aria-label="다음 달"><ChevronRightIcon className="size-5" /></Button>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-7 pb-2 text-center text-caption text-muted-foreground">{WEEKDAYS.map((name) => <span key={name}>{name}</span>)}</div>
              <div className="grid grid-cols-7 gap-1" aria-busy={calendar.sheets.isFetching}>
                {monthDays(month).map((day) => <DayCell key={day} day={day} part={partOn(day)} count={data.count} past={day < data.now.day} on={picked.days.includes(day)} onToggle={toggle} />)}
              </div>
              {picked.days.length ? <Button type="button" variant="ghost" className="mt-3 h-10" onClick={clear}>고른 날 비우기</Button> : null}
            </section>
            <BlockEditor key={`${sitting.id}${picked.days.join()}`} sitting={sitting} count={data.count} days={picked.days} parts={picked.days.flatMap((day) => partOn(day) ?? [])} onDone={clear} />
          </div>
        </>
      ) : isError ? null : <Skeleton className="h-[34rem] w-full rounded-card" />}
    </AdminPage>
  )
}

function DayCell({ day, part, count, past, on, onToggle }: { day: Day; part?: AdminPart; count: number; past: boolean; on: boolean; onToggle(day: Day): void }) {
  const booked = part?.seats.filter(({ booking }) => booking).length ?? 0
  const blocked = part?.seats.filter(({ block }) => block).length ?? 0
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      disabled={past || !part?.open}
      aria-pressed={on}
      aria-label={[dayLabel(day), part?.open ? `예약 ${booked}자리` : '쉬는 날', blocked ? `막음 ${blocked}자리` : ''].filter(Boolean).join(', ')}
      onClick={() => onToggle(day)}
      style={day.endsWith('-01') ? { gridColumnStart: weekday(day) + 1 } : undefined}
      className={cn(
        'flex h-16 min-w-0 flex-col items-stretch justify-start gap-0 rounded-control p-1.5 text-left ring-1 ring-inset sm:h-20 sm:p-2.5',
        on ? 'bg-primary-surface ring-2 ring-primary' : 'ring-border hover:ring-input',
      )}
    >
      <span className="text-caption tabular-nums">{Number(day.slice(8))}</span>
      <span className="mt-auto truncate text-[0.6875rem] text-muted-foreground sm:text-caption">{blocked ? `막음 ${blocked}` : ''}</span>
      <span className="truncate text-[0.75rem] font-medium tabular-nums sm:text-label">{part?.open && booked ? `${booked}/${count}` : ''}</span>
    </Button>
  )
}
