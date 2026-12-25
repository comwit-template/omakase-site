import { model, query } from '@comwit/state'
import { adminSitting, type AdminSitting } from '@/services/admin/api/sitting'
import type { AdminSittingState } from './types'

export const sitting = model<AdminSittingState>({
  sittings: query<AdminSitting[]>({ initialData: [], queryFn: () => adminSitting.findAll() }),
  busy: false,
})
