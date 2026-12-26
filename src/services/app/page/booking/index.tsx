'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useCounter } from '@/services/app/state/counter'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!counter.view.data) return null
  if (booking.shown) return <BookingCard booking={booking.shown} counter={counter.view.data.counter} />
  return (
    <div className={cn(container, 'grid gap-12 pt-6 pb-20 sm:pt-10 sm:pb-28 lg:grid-cols-[26rem_1fr] lg:gap-20')}>
      <div className="min-w-0">
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '이 브라우저에 저장한 체험 내역만 조회할 수 있습니다. 체험 시 사용한 예약번호와 전화번호를 입력해 주세요.' : '예약번호와 신청 시 입력한 전화번호를 입력해 주세요.'}</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
