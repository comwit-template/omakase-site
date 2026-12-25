'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { sittingSchema, type SittingInput } from '@/lib/counter'
import { fieldErrors } from '@/lib/form-errors'
import { NumberInput, TextInput } from '@/services/admin/_components'
import { useAdminSitting } from '@/services/admin/state/sitting'

export function SittingForm({ id, initial, onClose }: { id: string | null; initial: SittingInput; onClose(): void }) {
  const admin = useAdminSitting((state) => ({ busy: state.busy, actions: state.actions }))
  const [sitting, setSitting] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<SittingInput>) => {
    setErrors({})
    setSitting((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const found = fieldErrors(sittingSchema, sitting)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, sitting))) onClose()
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={sitting.name} placeholder="1부" onChange={(name) => set({ name })} error={errors.name} />
          <TextField label="시작하는 시각" error={errors.startsAt} helperText="이미 받은 예약의 시각은 바뀌지 않아요."><TimePicker value={clock(sitting.startsAt)} stepMinutes={10} onChange={(value) => set({ startsAt: minuteOf(value) })} className="h-11 bg-card" /></TextField>
          <NumberInput label="걸리는 시간" unit="분" value={sitting.minutes} onChange={(minutes) => set({ minutes })} error={errors.minutes} />
        </div>
        <fieldset>
          <legend className="text-label font-semibold">여는 요일</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => (
              <Label key={day} className="flex min-h-11 items-center gap-2 text-body"><Checkbox checked={sitting.week[day]} onCheckedChange={(open) => set({ week: sitting.week.map((now, index) => (index === day ? open === true : now)) })} /> {WEEKDAYS[day]}</Label>
            ))}
          </div>
          <p className="mt-2 text-body-sm text-muted-foreground">해마다 쉬는 날과 하루만 쉬는 날은 식당 정보에서 정해요.</p>
        </fieldset>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={sitting.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="flex gap-3 border-t border-border px-6 py-4">
        <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
        <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
      </div>
    </form>
  )
}
