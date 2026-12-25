'use client'

import type { CounterView } from '@/lib/counter'
import { useSeats } from '@/services/app/_components'
import { useCounter } from '@/services/app/state/counter'
import { Before } from './before'
import { Hands } from './hands'
import { Hero } from './hero'
import { Room } from './room'
import { Tasting } from './tasting'
import { useTonight } from './use-tonight'

export default function Home() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  return counter.view.data ? <Evening view={counter.view.data as CounterView} /> : null
}

/** 카운터에서 시작해 나오는 차례, 쥐는 손, 공간을 지나 예약하기 전에 볼 것으로 끝난다. */
function Evening({ view }: { view: CounterView }) {
  const { calendar } = useSeats()
  const tonight = useTonight(view, calendar)
  const { counter } = view
  return (
    <>
      <Hero counter={counter} tonight={tonight} />
      <Tasting course={counter.course} phone={counter.contact.phone} />
      <Hands hands={counter.hands} />
      <Room places={counter.places} />
      <Before counter={counter} />
    </>
  )
}
