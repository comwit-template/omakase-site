'use server'

import { createAction } from '@/lib/utils'
import { counterAction, readCounter, readSittings } from '@/server/counter'
import { questionRepository } from '@/server/repository'
import type { CounterAPI } from '../types'

const _find: CounterAPI['find'] = () =>
  counterAction(async () => {
    const [counter, sittings, questions] = await Promise.all([readCounter(), readSittings(), questionRepository.findAll()])
    return { counter, sittings, questions }
  })

export const find = createAction(_find)
