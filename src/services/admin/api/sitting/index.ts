import { resolveActions } from '@/lib/utils'

export * from './types'

import { findAll } from './actions/find-all'
import { save } from './actions/save'

export const adminSitting = resolveActions({ findAll, save })
