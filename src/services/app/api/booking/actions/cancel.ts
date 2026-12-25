'use server'

import { formatPhone } from '@/lib/booking'
import { readCode } from '@/lib/counter'
import { ActionError, createAction } from '@/lib/utils'
import { bookingRepository } from '@/server/repository'
import { presentBooking, counterAction } from '@/server/counter'
import type { BookingAPI } from '../types'

const _cancel: BookingAPI['cancel'] = (code, phone) =>
  counterAction(async () => {
    const row = await bookingRepository.findByCode(readCode(String(code)), formatPhone(String(phone)))
    if (!row) throw new ActionError('예약을 찾지 못했어요.')
    if (row.status !== 'requested' || !(await bookingRepository.setStatus(row, 'cancelled')))
      throw new ActionError('이미 확정된 예약은 전화로 취소해 주세요.')
    return presentBooking({ ...row, status: 'cancelled' })
  })

export const cancel = createAction(_cancel)
