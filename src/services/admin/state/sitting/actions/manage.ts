import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { SittingInput } from '@/lib/counter'
import { adminSitting } from '@/services/admin/api/sitting'
import { toastError } from '../../reason'
import { sitting } from '../model'
import type { AdminSittingActions } from '../types'

export const manageActions = action<AdminSittingActions>(({ state }) => {
  class ManageActions {
    private model = state(sitting)

    async save(id: string | null, input: SittingInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminSitting.save(id, input)
        await this.model.sittings.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }
  }
  return new ManageActions()
})
