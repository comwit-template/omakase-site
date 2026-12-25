import type { Query } from '@comwit/state'
import type { CounterView } from '@/lib/counter'

export type CounterState = { view: Query<CounterView | null> }
export type CounterActions = { refresh(): Promise<void> }
