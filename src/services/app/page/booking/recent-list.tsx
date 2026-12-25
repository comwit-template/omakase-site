'use client'

import { ChevronRightIcon } from '@comwit/ui/icons'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { BOOKING_STATUS, seatLabel, won } from '@/lib/counter'
import { useBooking } from '@/services/app/state/booking'

/** 견본에서만 보인다. 실제 사이트에서는 예약번호로만 찾는다. */
export function RecentList() {
  const booking = useBooking((state) => ({ recent: state.recent.load(), actions: state.actions }))
  if (!booking.recent.data.length) return null
  return (
    <section className="min-w-0">
      <h2 className="text-title-md font-medium">이 브라우저에서 신청한 예약</h2>
      <p className="mt-2 text-label text-muted-foreground">견본이라 실제로는 접수되지 않았어요.</p>
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {booking.recent.data.map((item) => (
          <li key={item.id}>
            <Button type="button" variant="plain" size="none" onClick={() => booking.actions.show(item)} className="flex w-full items-center gap-5 py-4 text-left">
              <span className="min-w-0 flex-1 text-pretty"><span className="block text-body font-medium tabular-nums">{dayLabel(item.day)} {item.sittingName} {clock(item.start)}</span><span className="block text-label text-soft-foreground tabular-nums">{seatLabel(item.seats)}, {won(item.total)}</span></span>
              <span className="text-label">{BOOKING_STATUS[item.status]}</span>
              <ChevronRightIcon className="size-5 text-muted-foreground" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
