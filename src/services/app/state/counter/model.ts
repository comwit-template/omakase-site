import { model, query } from '@comwit/state'
import type { CounterView } from '@/lib/counter'
import { counterApi } from '../source'
import type { CounterState } from './types'

export const counter = model<CounterState>({
  view: query<CounterView | null>({ initialData: null, queryFn: () => counterApi.find() }),
})
