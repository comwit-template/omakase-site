import type { SittingInput } from '@/lib/counter'

export type AdminSitting = SittingInput & { id: string }

export interface AdminSittingAPI {
  /** 숨긴 부까지 모두, 이른 시각부터 */
  findAll: () => Promise<AdminSitting[]>
  /** id 가 null 이면 새로 만든다. */
  save: (id: string | null, sitting: SittingInput) => Promise<void>
}
