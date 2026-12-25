'use client'

import { useBooking } from '@/services/app/state/booking'

/** 예약을 받는 기간의 찬 자리. 지금 시각이 필요해 브라우저에서 읽으므로 처음에는 null 이다. */
export function useSeats() {
  const booking = useBooking((state) => ({ calendar: state.calendar.load() }))
  const { data, isError, error } = booking.calendar
  return { calendar: data, failed: isError ? (error ?? '예약 자리를 불러오지 못했어요.') : null }
}
