'use client'

import { clock, dayLabel } from '@/lib/booking'
import { changeLines, readAvoid, refundRows, seatLabel, type CounterView } from '@/lib/counter'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle, QuoteLines, Rows } from '@/services/app/_components'
import { Consent, type Person } from './person-step'
import type { Draft } from './use-draft'

export function ConfirmStep({ view: { counter, questions }, draft, person, avoid, error, onChange }: { view: CounterView; draft: Draft; person: Person; avoid: Record<string, string[]>; error?: string; onChange(change: Partial<Person>): void }) {
  const { today, part, seats, price } = draft
  const { course, caution } = counter
  const careful = readAvoid(course, avoid, seats)
  const rows = [
    { title: '날짜', text: `${dayLabel(today!.day)} ${part!.sitting.name} ${clock(part!.sitting.startsAt)}` },
    { title: '자리', text: `${seatLabel(seats)}, ${seats.length}명` },
    ...(careful.length ? careful.map(({ seat, names, changes }) => ({ title: `${seat}번 못 먹는 재료`, text: [names.join(', '), ...changeLines(changes)].join('\n') })) : [{ title: '못 먹는 재료', text: '없음' }]),
    { title: '예약자', text: [person.name, person.phone].filter(Boolean).join(' · ') },
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [{ title: label, text: person.answers[id] }] : [])),
    ...(person.memo.trim() ? [{ title: '남긴 말', text: person.memo }] : []),
  ]
  return (
    <div className={cn(container, 'grid gap-x-16 gap-y-12 pt-5 md:pt-8 lg:grid-cols-[1.2fr_1fr]')}>
      <div>
        <h1 className={pageTitle}>이대로 신청할까요?</h1>
        <Rows rows={rows} className="mt-7" />
        <p className="mt-6 text-body text-pretty text-soft-foreground">{caution.allergy}</p>
      </div>
      <div className="lg:pt-19">
        <QuoteLines {...price} />
        <h2 className="mt-10 mb-3 text-title-md font-medium">예약금과 취소</h2>
        <p className="mb-4 text-body text-pretty text-soft-foreground">신청을 확인하면 전화나 문자로 예약금 보내실 곳을 알려 드려요. 지금은 돈을 내지 않아요.</p>
        <Rows rows={refundRows(course.refunds, price.total)} />
        <div className="mt-5"><Consent id="termsAgreed" checked={person.termsAgreed} error={error} onChange={(termsAgreed) => onChange({ termsAgreed })} title="예약금과 취소 기준에 동의해요" text={`예약금 ${price.deposit.toLocaleString('ko-KR')}원과 위의 취소 기준을 이 예약에 써요.`} /></div>
        {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 접수되지 않고 이 브라우저에만 남아요.</p> : null}
      </div>
    </div>
  )
}
