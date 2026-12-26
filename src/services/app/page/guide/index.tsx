'use client'

import { clock, WEEKDAYS } from '@/lib/booking'
import { refundRows, won, type Sitting } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, display, heading, Rows } from '@/services/app/_components'
import { useCounter } from '@/services/app/state/counter'

const openDays = ({ week }: Pick<Sitting, 'week'>) => [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day]).map((day) => WEEKDAYS[day]).join(' · ')

/** 식사 시간, 예약금과 취소, 날것과 알레르기, 방문 안내의 순서 */
export default function GuidePage() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  if (!counter.view.data) return null
  const { sittings } = counter.view.data
  const { course, caution, guides, origins, closures, contact, seats } = counter.view.data.counter
  const parts = [
    { title: '식사 시간', rows: [
      ...sittings.map((sitting) => ({ title: sitting.name, text: `${clock(sitting.startsAt)} – ${clock((sitting.startsAt + sitting.minutes) % 1440)} (${openDays(sitting)})` })),
      ...(closures.length ? [{ title: '쉬는 날', text: closures.map(({ day, name }) => `${day.split('-').slice(-2).map(Number).join('월 ')}일 ${name}`).join(', ') }] : []),
    ] },
    { title: '예약금과 취소', rows: [
      { title: '예약금', text: `1인 ${won(course.deposit)}입니다. 방문 당일 식사 금액에서 예약금을 차감합니다.` },
      ...refundRows(course.refunds, course.price).map((row) => ({ ...row, text: row.text.replace('%(', '%(1인 ') })),
    ] },
    { title: '날것과 알레르기', rows: [{ title: '날것', text: caution.raw }, { title: '알레르기', text: caution.allergy }] },
    { title: '방문 안내', rows: guides },
    { title: '단체 예약', rows: [{ title: `${seats.party + 1}인 이상`, text: `단체 예약과 카운터 대관은 ${contact.phone}로 문의해 주세요.` }] },
    { title: '원산지', rows: origins.map(({ name, value }) => ({ title: name, text: value })) },
  ].filter(({ rows }) => rows.length)
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-16 md:pb-40')}>
      <h1 className={display}>이용 안내</h1>
      <div className="mt-12 grid gap-16 md:mt-20 md:gap-24">
        {parts.map(({ title, rows }) => (
          <section key={title} className="grid gap-5 lg:grid-cols-12 lg:gap-x-10">
            <h2 className={cn(heading, 'lg:col-span-5')}>{title}</h2>
            <Rows rows={rows} className="lg:col-span-7" />
          </section>
        ))}
      </div>
    </div>
  )
}
