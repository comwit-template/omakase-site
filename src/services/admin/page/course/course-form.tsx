'use client'

import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { isFixed, PENALTY_LIMIT, type Course, type Ingredient, type Step } from '@/lib/counter'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'
import type { FormProps } from '../counter/content-page'
import { SaveBar } from '../counter/save-bar'
import { useContent } from '../counter/use-content'

const newId = () => crypto.randomUUID().slice(0, 8)

export function CourseForm({ initial, busy, onSave }: FormProps) {
  const { counter, error, set, submit } = useContent(initial, onSave)
  const { course } = counter
  const change = (next: Partial<Course>) => set('course', next)
  /** 재료를 지우면 그 재료를 쓰던 코스에서도 뺀다. */
  function setIngredients(ingredients: Ingredient[]) {
    const known = new Set(ingredients.map(({ id }) => id))
    const keep = (uses: string[]) => uses.filter((id) => known.has(id))
    change({ ingredients, steps: course.steps.map((step) => ({ ...step, uses: keep(step.uses), swaps: step.swaps.map((swap) => ({ ...swap, uses: keep(swap.uses) })) })) })
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="값과 취소 기준" description={`예약하는 분이 신청하기 전에 보고 동의해요. 예약금과 위약금은 총액의 ${PENALTY_LIMIT}%까지 정할 수 있어요. 2025년 12월에 고친 소비자분쟁해결기준이 예약을 받아 재료를 준비하는 식당에 권하는 비율이에요.`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="코스 이름" value={course.name} onChange={(name) => change({ name })} />
          <TextInput label="코스 글" value={course.text} onChange={(text) => change({ text })} />
          <NumberInput label="한 분 값" unit="원" value={course.price} onChange={(price) => change({ price })} />
          <NumberInput label="한 분 예약금" unit="원" value={course.deposit} onChange={(deposit) => change({ deposit })} />
        </div>
        <RowsEditor rows={course.refunds} noun="취소 기준" blank={() => ({ days: 7, percent: 0 })} onChange={(refunds) => change({ refunds })}>
          {(row, put) => (
            <>
              <NumberInput label="며칠 전까지" unit="일" value={row.days} helperText="0이면 당일에 취소하거나 오지 않았을 때예요." onChange={(days) => put({ days })} />
              <NumberInput label="총액에서 받는 비율" unit="%" value={row.percent} helperText="0이면 예약금을 모두 돌려드려요." onChange={(percent) => put({ percent })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="손님이 고르는 못 먹는 재료" description="대신 내는 것이 없는 코스에 들어간 재료는 바꿀 수 없는 재료로 보이고, 고르면 예약 대신 전화를 안내해요.">
        <RowsEditor rows={course.ingredients} noun="재료" blank={(): Ingredient => ({ id: newId(), name: '', note: '', remove: false })} onChange={setIngredients}>
          {(row, put) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => put({ name })} />
              <TextInput label="들어가는 것" value={row.note} placeholder="새우, 게" onChange={(note) => put({ note })} />
              <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={row.remove} onCheckedChange={(remove) => put({ remove: remove === true })} /> 바꾸지 않고 빼기만 하면 돼요</Label>
              <p className="flex min-h-11 items-center text-label text-muted-foreground">{isFixed(course, row.id) ? '바꿀 수 없는 재료로 보여요.' : '바꿔 드릴 수 있어요.'}</p>
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="코스 순서" description="들어가는 재료를 빠짐없이 골라 주세요. 못 먹는 재료를 고른 손님에게는 재료가 겹치지 않는 첫 번째 ‘대신 내는 것’이 보여요.">
        <RowsEditor rows={course.steps} noun="코스" blank={(): Step => ({ id: newId(), name: '', text: '', image: course.steps[0]?.image ?? counter.location.image, uses: [], swaps: [] })} onChange={(steps) => change({ steps })}>
          {(row, put) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => put({ name })} />
              <TextInput label="한 줄 글" value={row.text} onChange={(text) => put({ text })} />
              <div className="sm:col-span-2"><Uses label="들어가는 재료" ingredients={course.ingredients} uses={row.uses} onChange={(uses) => put({ uses })} /></div>
              <div className="border-l border-border pl-4 sm:col-span-2">
                <p className="mb-3 text-label font-semibold">못 먹는 분께 대신 내는 것</p>
                <RowsEditor rows={row.swaps} noun="대신 내는 것" blank={() => ({ name: '', uses: [] as string[] })} onChange={(swaps) => put({ swaps })}>
                  {(swap, edit) => (
                    <>
                      <div className="sm:col-span-2"><TextInput label="이름" value={swap.name} onChange={(name) => edit({ name })} /></div>
                      <div className="sm:col-span-2"><Uses label="들어가는 재료" ingredients={course.ingredients} uses={swap.uses} onChange={(uses) => edit({ uses })} /></div>
                    </>
                  )}
                </RowsEditor>
              </div>
              <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && put({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <SaveBar busy={busy} error={error} />
    </form>
  )
}

function Uses({ label, ingredients, uses, onChange }: { label: string; ingredients: Ingredient[]; uses: string[]; onChange(uses: string[]): void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-label font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ingredients.map(({ id, name }) => {
          const on = uses.includes(id)
          return <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => onChange(on ? uses.filter((other) => other !== id) : [...uses, id])} className="h-10 px-4">{name || '이름 없음'}</Chip>
        })}
      </div>
    </div>
  )
}
