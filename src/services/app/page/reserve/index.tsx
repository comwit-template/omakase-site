'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { planCourse, phoneSchema, readAnswers, type CounterView } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, useSeats } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useCounter } from '@/services/app/state/counter'
import { AvoidStep } from './avoid-step'
import { ConfirmStep } from './confirm-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { SeatStep } from './seat-step'
import { Steps } from './steps'
import { STEPS, useDraft } from './use-draft'

export default function Reserve() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  return counter.view.data ? <ReserveSteps view={counter.view.data as CounterView} /> : null
}

/** 자리 → 못 먹는 재료 → 예약자 → 확인. 고른 자리는 주소에, 나머지는 이 화면에만 둔다. */
function ReserveSteps({ view }: { view: CounterView }) {
  const { counter, questions } = view
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useSeats()
  /** 자리마다 못 먹는 재료. 아직 그 단계를 지나지 않았으면 answered 가 false 다. */
  const [avoid, setAvoid] = useState<Record<string, string[]>>({})
  const [answered, setAnswered] = useState(false)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const draft = useDraft(view, calendar, answered)
  const { today, part, seats, price, step, go } = draft
  /** 지금 고른 자리의 것만 보낸다. */
  const mine = Object.fromEntries(seats.flatMap((seat) => (avoid[seat]?.length ? [[seat, avoid[seat]]] : [])))
  const careful = Object.keys(mine).length > 0
  const stuck = Object.values(mine).some((ids) => planCourse(counter.course, ids).some(({ state }) => state === 'cannot'))

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(questions, person.answers)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '동의해야 신청할 수 있어요.',
      healthAgreed: !careful || person.healthAgreed ? undefined : '동의해야 주방장에게 전할 수 있어요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed', 'healthAgreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (!today || !part) return
    if (step === 'avoid') setAnswered(true)
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ day: today.day, part: part.sitting.id, seats, step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    // 새로 고치면 예약자 정보만 비므로 그 단계로 돌려보낸다.
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    if (!person.termsAgreed) {
      setErrors({ termsAgreed: '예약금과 취소 기준에 동의해 주세요.' })
      document.getElementById('person-termsAgreed')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    const sent = await booking.actions.request({
      ...person, sittingId: part.sitting.id, day: today.day, seats, avoid: mine, total: price.total, deposit: price.deposit, agreed: true, termsAgreed: true, healthAgreed: careful && person.healthAgreed,
    })
    if (sent) router.push('/booking')
    // 그 사이 다른 분이 잡은 자리면 자리부터 다시 고른다.
    else go({ step: 'seat' }, 'push')
  }
  const changePerson = (change: Partial<Person>) => {
    setErrors({})
    setPerson((now) => ({ ...now, ...change }))
  }

  return (
    <div className="pb-32">
      <div className={cn(container, 'pt-1 md:pt-4')}>
        <Steps draft={draft} />
        {failed ? <p role="alert" className="mt-5 text-body text-destructive">{failed}</p> : null}
      </div>
      {step === 'seat' ? <SeatStep counter={counter} draft={draft} /> : null}
      {step === 'avoid' ? <AvoidStep counter={counter} seats={seats} avoid={avoid} onChange={setAvoid} /> : null}
      {step === 'person' ? <PersonStep person={person} questions={questions} careful={careful} errors={errors} onChange={changePerson} /> : null}
      {step === 'confirm' ? <ConfirmStep view={view} draft={draft} person={person} avoid={mine} error={errors.termsAgreed} onChange={changePerson} /> : null}
      <NextBar draft={draft} ready={seats.length > 0 && !(step !== 'seat' && stuck)} busy={booking.busy} careful={careful} onNext={next} />
    </div>
  )
}
