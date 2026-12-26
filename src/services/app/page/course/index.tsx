'use client'

import { useState } from 'react'
import Link from 'next/link'
import { refundRows, won } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { AvoidPicker, AvoidResult, container, CourseBoard, display, heading, inkButton, Rows } from '@/services/app/_components'
import { useCounter } from '@/services/app/state/counter'

export default function CoursePage() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  const [avoid, setAvoid] = useState<string[]>([])
  if (!counter.view.data) return null
  const { course, contact, caution, origins } = counter.view.data.counter
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'grid gap-x-10 gap-y-10 pt-8 pb-12 md:pt-16 md:pb-16 lg:grid-cols-12')}>
        <div className="lg:col-span-5">
          <h1 className={display}>{course.name}</h1>
          <p className="mt-5 text-title-lg font-medium tabular-nums">{course.steps.length}가지 · 1인 {won(course.price)}</p>
          {course.text ? <p className="mt-2 max-w-md text-body text-pretty text-soft-foreground">{course.text}</p> : null}
          <Link href="/reserve" className={cn(inkButton, 'mt-8')}>자리 고르기</Link>
        </div>
        <div className="lg:col-span-7 lg:pt-3">
          <h2 className="mb-4 text-title-md font-medium">못 먹는 재료가 있으세요?</h2>
          <AvoidPicker course={course} value={avoid} onChange={setAvoid} />
          <AvoidResult course={course} avoid={avoid} phone={contact.phone} className="mt-5" />
        </div>
      </div>
      <CourseBoard course={course} avoid={avoid} />
      <div className={cn(container, 'grid gap-16 pt-20 md:gap-24 md:pt-32')}>
        <Part title="날것과 알레르기"><Rows rows={[{ title: '날것', text: caution.raw }, { title: '알레르기', text: caution.allergy }]} /></Part>
        {origins.length ? <Part title="원산지"><Rows rows={origins.map(({ name, value }) => ({ title: name, text: value }))} /></Part> : null}
        <Part title="예약금과 취소"><Rows rows={[{ title: '예약금', text: `1인 ${won(course.deposit)}` }, ...refundRows(course.refunds, course.price)]} /></Part>
      </div>
    </div>
  )
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="grid gap-5 lg:grid-cols-12 lg:gap-x-10">
    <h2 className={cn(heading, 'lg:col-span-5')}>{title}</h2>
    <div className="lg:col-span-7">{children}</div>
  </section>
)
