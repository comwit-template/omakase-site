import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminCounter, type CounterContent } from '@/services/admin/api/counter'
import { toastError } from '../../reason'
import { counter } from '../model'
import type { AdminCounterActions } from '../types'

export const saveActions = action<AdminCounterActions>(({ state }) => {
  class SaveActions {
    private model = state(counter)

    async save(content: CounterContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminCounter.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
