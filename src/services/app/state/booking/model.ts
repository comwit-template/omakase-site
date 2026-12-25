import { model, query } from '@comwit/state'
import type { Booking, SeatCalendar } from '@/lib/counter'
import { bookingApi, recentBookings } from '../source'
import type { BookingState } from './types'

export const booking = model<BookingState>({
  calendar: query<SeatCalendar | null>({ initialData: null, queryFn: () => bookingApi.calendar() }),
  recent: query<Booking[]>({ initialData: [], queryFn: recentBookings }),
  shown: null,
  busy: false,
})
