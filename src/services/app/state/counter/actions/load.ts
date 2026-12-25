import { action } from '@comwit/state'
import { counter } from '../model'
import type { CounterActions } from '../types'

export const loadActions = action<CounterActions>(({ state }) => {
  class LoadActions {
    private model = state(counter)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
