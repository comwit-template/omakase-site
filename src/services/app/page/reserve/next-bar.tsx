'use client'

import { clock, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { seatLabel, won } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import type { Draft, Step } from './use-draft'

const nextName = (step: Step, careful: boolean) => ({ seat: '재료 고르기', avoid: careful ? '이대로 전하기' : '없어요', person: '확인하기', confirm: '예약 신청' })[step]

/** 화면 아래에 고른 자리와 값, 다음 단추를 늘 둔다. 본문은 이 높이만큼 아래를 비운다. */
export function NextBar({ draft, ready, busy, careful, onNext }: { draft: Draft; ready: boolean; busy: boolean; careful: boolean; onNext(): void }) {
  const { today, part, seats, price, step } = draft
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className={cn(container, 'flex h-18 items-center justify-between gap-4 md:h-20')}>
        <p className="min-w-0 leading-snug md:flex md:items-baseline md:gap-8">
          <span className="block truncate text-body font-medium tabular-nums md:text-title-md">
            {today && part ? `${shortDay(today.day)} ${WEEKDAYS[weekday(today.day)]} ${part.sitting.name} ${clock(part.sitting.startsAt)}` : ''}{seats.length ? <span className="max-md:hidden">, {seatLabel(seats)} 자리</span> : null}
          </span>
          <span className="block truncate text-label text-soft-foreground tabular-nums md:text-body">
            {seats.length ? <><span className="md:hidden">{seatLabel(seats)}, </span>{won(price.total)}<span className="max-md:hidden"> (예약금 {won(price.deposit)})</span></> : '자리를 골라 주세요'}
          </span>
        </p>
        <Button type="button" className="h-12 min-w-32 shrink-0 px-6 text-body font-medium md:h-13 md:min-w-48" disabled={!ready || busy} onClick={onNext}>
          {busy ? '보내는 중…' : nextName(step, careful)}
        </Button>
      </div>
    </div>
  )
}
