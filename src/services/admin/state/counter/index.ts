'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { counter } from './model'
import type { AdminCounterActions, AdminCounterState } from './types'

export const useAdminCounter = create<AdminCounterState, AdminCounterActions>(counter, { actions: [saveActions] })
