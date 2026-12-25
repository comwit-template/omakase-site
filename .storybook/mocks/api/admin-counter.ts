import { fn } from 'storybook/test'
import type { AdminCounterAPI } from '../../../src/services/admin/api/counter'
import { data } from './admin-data'

export const adminCounter = {
  find: fn<AdminCounterAPI['find']>(async () => structuredClone(data.content)),
  save: fn<AdminCounterAPI['save']>(async (content) => {
    data.content = structuredClone(content)
  }),
} satisfies AdminCounterAPI
