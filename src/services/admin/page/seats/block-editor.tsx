'use client'

import { useState } from 'react'
import { shortDay, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { allSeats, seatLabel } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { adminCard, TextInput } from '@/services/admin/_components'
import { useAdminCalendar, type AdminPart } from '@/services/admin/state/calendar'

export function BlockEditor({ sitting, count, days, parts, onDone }: { sitting: AdminPart; count: number; days: Day[]; parts: AdminPart[]; onDone(): void }) {
  const calendar = useAdminCalendar((state) => ({ busy: state.busy, actions: state.actions }))
  const [seats, setSeats] = useState<number[]>([])
  const [reason, setReason] = useState('')
  if (!days.length)
    return <aside className={cn(adminCard, 'p-6 text-body text-muted-foreground')}>달력에서 날짜를 누르면 그날의 자리를 막을 수 있어요. 여러 날을 함께 골라도 돼요.</aside>

  const taken = new Set(parts.flatMap((part) => part.seats.map(({ seat }) => seat)))
  const free = allSeats(count).filter((seat) => !taken.has(seat))
  const blocks = parts.flatMap((part, index) => {
    const mine = Map.groupBy(part.seats.filter(({ block }) => block), ({ block }) => block!.id)
    return [...mine].map(([id, list]) => ({ id, day: days[index], reason: list[0].block!.reason, seats: list.map(({ seat }) => seat) }))
  })
  return (
    <aside className={cn(adminCard, 'divide-y divide-border')}>
      <h2 className="px-6 py-5 text-title-md">{sitting.name}, {days.length === 1 ? shortDay(days[0]) : `${days.length}일`}</h2>
      <div className="space-y-4 px-6 py-5">
        <div role="group" aria-label="막을 자리">
          <p className="flex items-center justify-between text-label font-semibold">막을 자리
            <Button type="button" variant="ghost" className="h-9 px-2 text-label" disabled={!free.length} onClick={() => setSeats(seats.length === free.length ? [] : free)}>{seats.length === free.length && free.length ? '모두 빼기' : '빈자리 모두'}</Button>
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {allSeats(count).map((seat) => {
              const on = seats.includes(seat)
              return (
                <Button key={seat} type="button" variant="outline" disabled={taken.has(seat)} aria-pressed={on} aria-label={`${seat}번 자리`} onClick={() => setSeats(on ? seats.filter((other) => other !== seat) : [...seats, seat])} className={cn('h-11 bg-card px-0 tabular-nums', on && 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground')}>
                  {seat}
                </Button>
              )
            })}
          </div>
          {taken.size ? <p className="mt-2 text-caption text-muted-foreground">고른 날 가운데 하루라도 찬 자리는 누를 수 없어요.</p> : null}
        </div>
        <TextInput label="까닭" value={reason} placeholder="전화 예약 김○○ 님" helperText="예약하는 분에게는 보이지 않아요." onChange={(value) => setReason(value.slice(0, 60))} />
        <Button
          type="button"
          className="h-11 w-full"
          disabled={calendar.busy || !seats.length}
          onClick={async () => {
            if (await calendar.actions.block({ sittingId: sitting.id, days, seats, reason })) onDone()
          }}
        >
          자리 막기
        </Button>
      </div>
      {blocks.length ? (
        <ul className="divide-y divide-border">
          {blocks.map((block) => (
            <li key={block.id} className="flex items-center gap-3 py-3 pr-4 pl-6">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-label font-medium">{block.reason || '막은 자리'}</span>
                <span className="block text-caption text-muted-foreground tabular-nums">{shortDay(block.day)} {seatLabel(block.seats)}</span>
              </span>
              <Button type="button" variant="outline" className="h-10 bg-card" disabled={calendar.busy} onClick={() => calendar.actions.unblock([block.id])} aria-label={`${shortDay(block.day)} ${seatLabel(block.seats)} 열기`}>열기</Button>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  )
}
