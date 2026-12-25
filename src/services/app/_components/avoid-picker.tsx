'use client'

import { Chip } from '@/lib/components/ui/chip'
import { isFixed, type Course } from '@/lib/counter'
import { cn } from '@/lib/utils'

/** 못 먹는 재료 고르기. 바꿔 드릴 수 없는 재료는 따로 모아 고르기 전에 알려 준다. */
export function AvoidPicker({ course, value, onChange, className }: { course: Course; value: string[]; onChange(ids: string[]): void; className?: string }) {
  const [fixed, open] = [true, false].map((want) => course.ingredients.filter(({ id }) => isFixed(course, id) === want))
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((other) => other !== id) : [...value, id])
  const chips = (list: Course['ingredients']) => (
    <div className="flex flex-wrap gap-2">
      {list.map(({ id, name, note }) => {
        const on = value.includes(id)
        return (
          <Chip key={id} variant="outline" aria-pressed={on} onClick={() => toggle(id)} className={cn('h-auto min-h-12 rounded-control bg-transparent px-4 py-2 text-left text-body', on && 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background')}>
            <span>{name}{note ? <span className={cn('ml-2 text-caption', on ? 'opacity-80' : 'text-muted-foreground')}>{note}</span> : null}</span>
          </Chip>
        )
      })}
    </div>
  )
  return (
    <div className={className}>
      {chips(open)}
      {fixed.length ? (
        <div className="mt-5">
          <p className="mb-2 text-label text-soft-foreground">바꿔 드릴 수 없는 재료</p>
          {chips(fixed)}
        </div>
      ) : null}
    </div>
  )
}
