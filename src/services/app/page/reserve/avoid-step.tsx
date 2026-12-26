'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { planCourse, type Counter } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { AvoidPicker, AvoidResult, container, CourseBoard, pageTitle, Rows } from '@/services/app/_components'

/** 자리마다 못 먹는 재료를 고르면 그 자리에 나갈 코스에서 바뀌는 점이 보인다. */
export function AvoidStep({ counter, seats, avoid, onChange }: { counter: Counter; seats: number[]; avoid: Record<string, string[]>; onChange(avoid: Record<string, string[]>): void }) {
  const { course, caution, contact } = counter
  const [asked, setAsked] = useState(seats[0])
  const seat = seats.includes(asked) ? asked : seats[0]
  const mine = avoid[seat] ?? []
  return (
    <div className="pt-5 md:pt-8">
      <div className={cn(container, 'grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.3fr]')}>
        <div>
          <h1 className={pageTitle}>못 먹는 재료가 있으세요?</h1>
          <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">자리별로 피해야 할 재료를 선택하면 대체 메뉴를 확인할 수 있습니다. 없으면 바로 예약자 정보를 입력해 주세요.</p>
          <Rows rows={[{ title: '날것', text: caution.raw }, { title: '알레르기', text: caution.allergy }]} className="mt-8 max-lg:hidden" />
        </div>
        <div>
          {seats.length > 1 ? (
            <div role="tablist" aria-label="자리" className="mb-6 flex flex-wrap gap-x-5 border-b border-border">
              {seats.map((one) => {
                const on = one === seat
                const stuck = planCourse(course, avoid[one] ?? []).some(({ state }) => state === 'cannot')
                return (
                  <Button key={one} type="button" variant="plain" size="none" role="tab" aria-selected={on} onClick={() => setAsked(one)} className={cn('-mb-px h-12 border-b text-body whitespace-nowrap', on ? 'border-foreground font-semibold' : 'border-transparent font-normal text-soft-foreground')}>
                    {one}번 자리{avoid[one]?.length ? <span className={cn('ml-1.5', stuck && 'text-vermilion')}>{avoid[one].length}</span> : null}
                  </Button>
                )
              })}
            </div>
          ) : null}
          <AvoidPicker key={seat} course={course} value={mine} onChange={(ids) => onChange({ ...avoid, [seat]: ids })} />
          <AvoidResult course={course} avoid={mine} phone={contact.phone} booking className="mt-5" />
        </div>
      </div>
      <CourseBoard course={course} avoid={mine} compact className="mt-8 md:mt-12" />
      <div className={cn(container, 'pt-8 lg:hidden')}><Rows rows={[{ title: '날것', text: caution.raw }, { title: '알레르기', text: caution.allergy }]} /></div>
    </div>
  )
}
