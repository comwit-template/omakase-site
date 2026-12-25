'use client'

import { useState } from 'react'
import Link from 'next/link'
import { won, type Course } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { AvoidPicker, AvoidResult, container, CourseBoard, heading, textLink } from '@/services/app/_components'

/** 나오는 차례와 못 먹는 재료. 고르면 바로 아래에서 바뀌는 점이 보인다. */
export function Tasting({ course, phone }: { course: Course; phone: string }) {
  const [avoid, setAvoid] = useState<string[]>([])
  return (
    <section className="pt-20 md:pt-32">
      <div className={cn(container, 'grid gap-x-10 gap-y-8 pb-10 md:pb-14 lg:grid-cols-12')}>
        <div className="lg:col-span-5">
          <h2 className={heading}>{course.name}</h2>
          <p className="mt-3 text-body text-soft-foreground tabular-nums">{course.steps.length}가지, 한 분 {won(course.price)}</p>
          <Link href="/course" className={cn(textLink, 'mt-2')}>코스 자세히 보기</Link>
        </div>
        <div className="lg:col-span-7">
          <h3 className="mb-4 text-title-md font-medium">못 먹는 재료가 있으세요?</h3>
          <AvoidPicker course={course} value={avoid} onChange={setAvoid} />
          <AvoidResult course={course} avoid={avoid} phone={phone} className="mt-5" />
        </div>
      </div>
      <CourseBoard course={course} avoid={avoid} compact />
    </section>
  )
}
