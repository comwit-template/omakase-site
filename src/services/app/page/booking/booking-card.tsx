'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { changeLines, refundRows, seatLabel, type Booking, type Counter } from '@/lib/counter'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle, QuoteLines, Rows, SeatRail } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '자리를 잡아 두었어요', text: '확인하고 예약금 보내실 곳을 적어 주신 번호로 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '시작 10분 전까지 와 주세요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '다녀가 주셔서 고마워요', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 잡아 둔 자리를 맨 위에 보여 준다. */
export function BookingCard({ booking: item, counter }: { booking: Booking; counter: Counter }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    { title: '예약번호', text: item.code },
    { title: '날짜', text: `${dayLabel(item.day)} ${item.sittingName} ${clock(item.start)}` },
    { title: '자리', text: `${seatLabel(item.seats)}, ${item.seats.length}명` },
    ...item.avoid.map(({ seat, names, changes }) => ({ title: `${seat}번 못 먹는 재료`, text: [names.join(', '), ...changeLines(changes)].join('\n') })),
    { title: '예약자', text: `${item.name} · ${item.phone}` },
    ...item.answers.map(({ label, value }) => ({ title: label, text: value })),
    ...(item.memo ? [{ title: '남긴 말', text: item.memo }] : []),
    { title: '오시는 곳', text: counter.location.address },
  ]
  // 자리 수를 바꾼 뒤에도 그때의 자리가 보이게 넉넉한 쪽을 쓴다.
  const seats = { ...counter.seats, count: Math.max(counter.seats.count, ...item.seats) }
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn('wood', item.status === 'cancelled' && 'opacity-50 grayscale')}>
        <div className={cn(container, 'py-8 md:py-14')}><SeatRail seats={seats} taken={[]} picked={item.seats} quiet className="step-rail" /></div>
      </div>
      <div className={cn(container, 'grid gap-12 pt-10 md:pt-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16')}>
        <div>
          <h1 className={pageTitle}>{head.title}</h1>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
          {sampleSite ? <p className="mt-7 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
          <Rows rows={rows} className="mt-8" />
          <div className="mt-7 flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-12 bg-transparent px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
            {item.status === 'requested' ? (
              <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
            ) : null}
            {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
          </div>
          {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">자리를 바꾸거나 취소하려면 <a href={`tel:${counter.contact.phone}`} className="tabular-nums underline underline-offset-4">{counter.contact.phone}</a>번으로 전화해 주세요.</p> : null}
        </div>
        <aside className="self-start">
          <QuoteLines lines={item.lines} total={item.total} deposit={item.deposit} />
          <h2 className="mt-12 mb-3 text-title-md font-medium">취소 기준</h2>
          <Rows rows={refundRows(item.refunds, item.total)} />
          <h2 className="mt-12 mb-3 text-title-md font-medium">오시기 전에</h2>
          <Rows rows={[{ title: '알레르기', text: counter.caution.allergy }, ...counter.guides.slice(0, 3)]} />
        </aside>
      </div>
    </div>
  )
}
