import { fn } from 'storybook/test'
import type { AdminSittingAPI } from '../../../src/services/admin/api/sitting'
import { data } from './admin-data'

export const adminSitting = {
  findAll: fn<AdminSittingAPI['findAll']>(async () => structuredClone(data.sittings)),
  save: fn<AdminSittingAPI['save']>(async (id, sitting) => {
    if (id) data.sittings = data.sittings.map((item) => (item.id === id ? { ...sitting, id } : item))
    else data.sittings.push({ ...sitting, id: `sitting-${data.sittings.length}` })
    data.sittings.sort((a, b) => a.startsAt - b.startsAt)
  }),
} satisfies AdminSittingAPI
