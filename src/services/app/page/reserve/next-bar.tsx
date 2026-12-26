'use client'

import { clock, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { seatLabel, won } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { sampleSite } from '@/lib/site-mode'
import { container } from '@/services/app/_components'
import type { Draft, Step } from './use-draft'

const nextName: Record<Step, string> = {
  seat: '재료 선택',
  avoid: '예약자 정보 입력',
  person: '신청 내용 확인',
  confirm: sampleSite ? '체험 내역 저장' : '예약 신청',
}

/** 화면 아래에 고른 자리와 값, 다음 단추를 늘 둔다. 본문은 이 높이만큼 아래를 비운다. */
export function NextBar({ draft, ready, busy, onNext }: { draft: Draft; ready: boolean; busy: boolean; onNext(): void }) {
  const { today, part, seats, price, step } = draft
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className={cn(container, 'flex min-h-18 items-center justify-between gap-2 py-2 md:min-h-20')}>
        <p className="min-w-0 leading-snug lg:flex lg:items-baseline lg:gap-8">
          <span className="block text-label font-medium tabular-nums lg:text-title-md">
            {today && part ? `${shortDay(today.day)} ${WEEKDAYS[weekday(today.day)]} ${part.sitting.name} ${clock(part.sitting.startsAt)}` : ''}{seats.length ? <span className="ml-2">{seatLabel(seats)}</span> : null}
          </span>
          <span className="block text-label text-soft-foreground tabular-nums lg:text-body">
            {seats.length ? <>총액 {won(price.total)}<span className="block sm:ml-3 sm:inline">예약금 {won(price.deposit)}</span></> : '자리를 골라 주세요'}
          </span>
        </p>
        <Button type="button" className="h-12 min-w-30 shrink-0 px-3 text-label md:px-6 md:text-body font-medium md:h-13 md:min-w-48" disabled={!ready || busy} onClick={onNext}>
          {busy ? '처리 중…' : nextName[step]}
        </Button>
      </div>
    </div>
  )
}
