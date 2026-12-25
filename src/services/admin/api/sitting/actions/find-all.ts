'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { counterAction } from '@/server/counter'
import { sittingRepository } from '@/server/repository'
import type { AdminSittingAPI } from '../types'

const _findAll: AdminSittingAPI['findAll'] = () =>
  counterAction(async () => {
    await requireAdmin()
    return sittingRepository.findAll()
  })

export const findAll = createAction(_findAll)
