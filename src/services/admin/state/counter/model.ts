import { model, query } from '@comwit/state'
import { adminCounter, type CounterContent } from '@/services/admin/api/counter'
import type { AdminCounterState } from './types'

export const counter = model<AdminCounterState>({
  content: query<CounterContent | null>({ initialData: null, queryFn: () => adminCounter.find() }),
  busy: false,
})
