'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { sitting } from './model'
import type { AdminSittingActions, AdminSittingState } from './types'

export const useAdminSitting = create<AdminSittingState, AdminSittingActions>(sitting, { actions: [manageActions] })
