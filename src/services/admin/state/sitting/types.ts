import type { Query } from '@comwit/state'
import type { SittingInput } from '@/lib/counter'
import type { AdminSitting } from '@/services/admin/api/sitting'

export type { AdminSitting } from '@/services/admin/api/sitting'
export type AdminSittingState = { sittings: Query<AdminSitting[]>; busy: boolean }
export type AdminSittingActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, sitting: SittingInput): Promise<boolean>
}
