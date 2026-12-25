'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readCounter, counterAction } from '@/server/counter'
import type { AdminCounterAPI } from '../types'

const _find: AdminCounterAPI['find'] = () =>
  counterAction(async () => {
    await requireAdmin()
    const [counter, questions] = await Promise.all([readCounter(), questionRepository.findAll()])
    return { counter, questions }
  })

export const find = createAction(_find)
