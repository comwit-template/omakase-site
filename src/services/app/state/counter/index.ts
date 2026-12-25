'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { counter } from './model'
import type { CounterActions, CounterState } from './types'

export const useCounter = create<CounterState, CounterActions>(counter, { actions: [loadActions] })
