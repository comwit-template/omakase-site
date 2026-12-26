'use client'

import Link from 'next/link'
import { refundRows, won, type Counter } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, heading, inkButton, Rows } from '@/services/app/_components'

/** 예약하기 전에 볼 것. 예약금, 취소, 날것, 알레르기 */
export function Before({ counter }: { counter: Counter }) {
  const { course, caution } = counter
  return (
    <section className={cn(container, 'grid gap-x-10 gap-y-8 py-24 md:py-40 lg:grid-cols-12')}>
      <div className="lg:col-span-5">
        <h2 className={heading}>예약하기 전에</h2>
        <Link href="/reserve" className={cn(inkButton, 'mt-8 max-lg:hidden')}>자리 고르기</Link>
      </div>
      <div className="lg:col-span-7">
        <Rows rows={[
          { title: '예약금', text: `1인 ${won(course.deposit)}입니다. 방문 당일 식사 금액에서 예약금을 차감합니다.` },
          ...refundRows(course.refunds),
          { title: '날것', text: caution.raw },
          { title: '알레르기', text: caution.allergy },
        ]} />
        <Link href="/reserve" className={cn(inkButton, 'mt-8 w-full lg:hidden')}>자리 고르기</Link>
      </div>
    </section>
  )
}
