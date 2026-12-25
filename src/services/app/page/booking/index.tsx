'use client'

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
        <p className="mt-2 text-body text-soft-foreground">예약번호와 신청할 때 적은 전화번호를 넣어 주세요.</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
