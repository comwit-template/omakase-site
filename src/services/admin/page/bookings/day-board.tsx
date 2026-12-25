'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addDays, clock, dayLabel, kstToday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { allSeats } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { adminCard } from '@/services/admin/_components'
import { useAdminBooking } from '@/services/admin/state/booking'
import { useAdminCalendar, type AdminPart } from '@/services/admin/state/calendar'
import { STATUS_STYLE } from './status-chip'

/** 하루의 카운터. 부마다 자리를 한 줄로 놓고 앉을 분과 못 먹는 재료를 적는다. 누르면 옆에 예약이 열린다. */
export function DayBoard() {
  const [day, setDay] = useState<Day>(() => kstToday())
  const calendar = useAdminCalendar((state) => ({ sheets: state.sheets.load({ from: day, to: addDays(day, 1) }) }))
  const { data, isError, error } = calendar.sheets
  const sheet = data?.days.find((item) => item.day === day)
  const parts = sheet?.parts.filter(({ open, seats }) => open || seats.length) ?? []
  return (
    <section aria-label="하루의 카운터" className={cn(adminCard, 'overflow-hidden')}>
      <div className="flex items-center justify-between px-5 py-3">
        <h2 className="text-title-md tabular-nums">{dayLabel(day)}</h2>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setDay(addDays(day, -1))} aria-label="앞날"><ChevronLeftIcon className="size-5" /></Button>
          <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => setDay(kstToday())}>오늘</Button>
          <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => setDay(addDays(day, 1))} aria-label="다음 날"><ChevronRightIcon className="size-5" /></Button>
        </div>
      </div>
      {isError ? <p role="alert" className="px-5 pb-5 text-body text-destructive">{error}</p> : null}
      {data && sheet ? (
        <div className="border-t border-border">
          {parts.map((part) => <Row key={part.id} part={part} count={data.count} />)}
          {parts.length ? null : <p className="px-5 py-14 text-center text-body text-muted-foreground">{sheet.closure ? `쉬는 날이에요 (${sheet.closure})` : '쉬는 날이에요'}</p>}
        </div>
      ) : isError ? null : <Skeleton className="m-5 h-60" />}
    </section>
  )
}

function Row({ part, count }: { part: AdminPart; count: number }) {
  const booking = useAdminBooking((state) => ({ actions: state.actions }))
  const left = count - part.seats.length
  return (
    <div className="border-b border-border px-5 py-5 last:border-b-0">
      <h3 className="flex items-baseline gap-3 text-title-sm">{part.name} <span className="tabular-nums">{clock(part.startsAt)}</span><span className="text-label font-normal text-muted-foreground">{left ? `${left}자리 비었어요` : '다 찼어요'}</span></h3>
      <ul className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-[repeat(var(--seats),minmax(0,1fr))]" style={{ '--seats': count } as React.CSSProperties}>
        {allSeats(count).map((number) => {
          const seat = part.seats.find((item) => item.seat === number)
          const cell = 'flex h-24 w-full flex-col items-start justify-start gap-0 overflow-hidden rounded-control px-3 py-2.5 text-left text-label'
          return (
            <li key={number}>
              {seat?.booking ? (
                <Button type="button" variant="plain" size="none" onClick={() => booking.actions.open(seat.booking!.id)} aria-label={[`${part.name} ${number}번`, seat.booking.name, ...seat.booking.avoid].join(', ')} className={cn(cell, STATUS_STYLE[seat.booking.status])}>
                  <span className="text-caption tabular-nums opacity-75">{number}</span>
                  <span className="w-full truncate font-semibold">{seat.booking.name}</span>
                  {seat.booking.avoid.length ? <span className="mt-auto max-w-full truncate bg-destructive px-1.5 text-caption leading-5 text-white">{seat.booking.avoid.join(', ')}</span> : null}
                </Button>
              ) : (
                <div className={cn(cell, 'text-muted-foreground ring-1 ring-border ring-inset', seat && 'hatch')}>
                  <span className="text-caption tabular-nums">{number}</span>
                  {seat?.block ? <span className="max-w-full truncate bg-card px-1.5 text-caption leading-5">{seat.block.reason || '막음'}</span> : null}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
