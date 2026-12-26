'use client'

import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import type { Question } from '@/lib/counter'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'

export type Person = { name: string; phone: string; memo: string; answers: Record<string, string>; agreed: boolean; healthAgreed: boolean; termsAgreed: boolean }
export type PersonErrors = { name?: string; phone?: string; answers?: string; agreed?: string; healthAgreed?: string; termsAgreed?: string }
export const emptyPerson: Person = { name: '', phone: '', memo: '', answers: {}, agreed: false, healthAgreed: false, termsAgreed: false }

export function PersonStep({ person, questions, careful, errors, onChange }: { person: Person; questions: Question[]; /** 못 먹는 재료를 적었는지. 건강 정보라 따로 동의를 받는다. */ careful: boolean; errors: PersonErrors; onChange(change: Partial<Person>): void }) {
  const answer = (id: string, value: string) => onChange({ answers: { ...person.answers, [id]: value } })
  return (
    <div className={cn(container, 'pt-5 md:pt-8')}>
      <h1 className={pageTitle}>예약자 정보</h1>
      {sampleSite ? <p className="mt-3 max-w-xl text-body text-soft-foreground">예약 체험 중입니다. 실제 개인정보나 건강정보는 입력하지 마세요. 입력 내용은 이 브라우저에만 남습니다.</p> : null}
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="person-name">
            <TextField label="이름" required error={errors.name}>
              <Input value={person.name} maxLength={20} autoComplete={sampleSite ? 'off' : 'name'} onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="person-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete={sampleSite ? 'off' : 'tel'} placeholder="010-0000-0000" value={person.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
            </TextField>
          </div>
        </div>
        <div id="person-answers" className="space-y-7">
          {questions.map((question) =>
            question.kind === 'choice' ? (
              <div key={question.id} role="radiogroup" aria-label={question.label}>
                <p className="text-label font-semibold">{question.label}{question.required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = person.answers[question.id] === option
                    return (
                      <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => answer(question.id, on && !question.required ? '' : option)} className="h-12 bg-card px-5 text-body data-[on=true]:bg-foreground" data-on={on}>
                        {option}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ) : (
              <TextField key={question.id} label={question.label} required={question.required}>
                <Input value={person.answers[question.id] ?? ''} maxLength={200} onChange={(event) => answer(question.id, event.target.value)} className="h-13 bg-card text-body" />
              </TextField>
            ),
          )}
          {errors.answers ? <p role="alert" className="text-label text-destructive">{errors.answers}</p> : null}
        </div>
        <TextField label="요청 사항 (선택)">
          <Textarea value={person.memo} maxLength={300} placeholder="알레르기는 앞 단계에서 골라 주세요."  onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 bg-card text-body" />
        </TextField>
        <div className="space-y-5 border-t border-border pt-6">
          <Consent id="agreed" checked={person.agreed} error={errors.agreed} onChange={(agreed) => onChange({ agreed })} title="개인정보 수집·이용 동의" text={sampleSite ? '체험 내역 조회를 위해 이름과 전화번호를 이 브라우저에 저장합니다.' : '이름과 전화번호는 예약 확인과 안내에 사용하며 방문 1년 후 삭제합니다. 동의하지 않으면 예약을 신청할 수 없습니다.'} />
          {careful ? <Consent id="healthAgreed" checked={person.healthAgreed} error={errors.healthAgreed} onChange={(healthAgreed) => onChange({ healthAgreed })} title="건강정보 처리 동의 (피해야 할 재료)" text={sampleSite ? '선택한 재료와 대체 메뉴를 이 브라우저에만 저장합니다. 주방장에게 전송하지 않습니다.' : '선택한 재료는 주방장에게 전달해 코스 변경에만 사용하고 예약 정보와 함께 삭제합니다. 동의하지 않으면 앞 단계에서 재료 선택을 해제해 주세요.'} /> : null}
        </div>
      </div>
    </div>
  )
}

export function Consent({ id, checked, error, title, text, onChange }: { id: string; checked: boolean; error?: string; title: string; text: string; onChange(checked: boolean): void }) {
  return (
    <div id={`person-${id}`}>
      <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <Checkbox checked={checked} onCheckedChange={(next) => onChange(next === true)} className="size-5" />
        {title}
      </Label>
      <p className="pl-8 text-label text-pretty text-muted-foreground">{text}</p>
      {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
    </div>
  )
}
