'use server'

import { z } from 'zod'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { counterAction, dayList, readCounter, recordId } from '@/server/counter'
import { seatRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const blockSchema = z.object({
  sittingId: recordId,
  days: dayList,
  seats: z.array(z.number().int().min(1)).min(1, '막을 자리를 골라 주세요.').max(14),
  reason: z.string().trim().max(60, '까닭은 60자까지 쓸 수 있어요.'),
})

const _block: AdminCalendarAPI['block'] = (input) =>
  counterAction(async () => {
    await requireAdmin()
    const { sittingId, days, seats, reason } = blockSchema.parse(input)
    const counter = await readCounter()
    if (seats.some((seat) => seat > counter.seats.count)) throw new ActionError('없는 자리예요. 다시 골라 주세요.')
    if (!(await seatRepository.block({ sittingId, days: [...new Set(days)], seats: [...new Set(seats)], reason })))
      throw new ActionError('고른 자리에 예약이 있거나 이미 막았어요. 빈자리만 막을 수 있어요.')
  })

export const block = createAction(_block)
