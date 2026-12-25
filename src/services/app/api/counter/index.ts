import { resolveActions } from '@/lib/utils'

export * from './types'

import { find } from './actions/find'

export const counter = resolveActions({ find })
