'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { counterAction, recordId } from '@/server/counter'
import { seatRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _unblock: AdminCalendarAPI['unblock'] = (ids) =>
  counterAction(async () => {
    await requireAdmin()
    await seatRepository.unblock(z.array(recordId).min(1).max(100).parse(ids))
  })

export const unblock = createAction(_unblock)
