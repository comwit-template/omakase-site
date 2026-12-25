import type { Query } from '@comwit/state'
import type { CounterContent } from '@/services/admin/api/counter'

export type { EditedQuestion, CounterContent } from '@/services/admin/api/counter'
export type AdminCounterState = { content: Query<CounterContent | null>; busy: boolean }
export type AdminCounterActions = { save(content: CounterContent): Promise<void> }
