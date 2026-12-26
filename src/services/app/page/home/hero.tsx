'use client'

import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { clock, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { seatLabel, won, type Counter } from '@/lib/counter'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { inkButton, SeatRail } from '@/services/app/_components'
import type { Tonight } from './use-tonight'

const arrow = cn('grid size-10 shrink-0 md:size-11 place-items-center rounded-full transition-opacity hover:opacity-60 disabled:opacity-25', focusRing)

/**
 * 삼나무 한 장. 젓가락 받침이 곧 자리라 오늘 빈자리에는 젓가락이 있고 찬 자리에는 없다.
 * 넓은 화면은 받침이 아래에 옆으로, 휴대폰은 오른쪽에 아래로 이어진다.
 */
export function Hero({ counter, tonight }: { counter: Counter; tonight: Tonight }) {
  const { hero, seats, course } = counter
  const { today, part, picked } = tonight
  return (
    <section aria-label="저녁 카운터" className="hero">
      <picture>
        <source media="(min-width: 768px)" srcSet={hero.image.url} width={hero.image.width} height={hero.image.height} />
        <img src={hero.mobileImage.url} width={hero.mobileImage.width} height={hero.mobileImage.height} alt="삼나무 카운터에 놓인 초밥 한 점" fetchPriority="high" className="hero-photo" />
      </picture>
      <div className="hero-line">
        <p className="myeong text-title-md md:text-title-lg">{course.name} <span className="text-label max-[375px]:block md:text-body">{course.steps.length}가지</span></p>
        <p className="mt-1 text-label tabular-nums md:text-body">
          1인 {won(course.price)}<span className="block md:ml-4 md:inline">예약금 {won(course.deposit)}</span>
        </p>
        <p className="mt-4 text-label">{picked.length ? '초밥은 고른 자리, 젓가락은 빈자리입니다.' : '젓가락이 놓인 곳이 빈자리입니다.'}</p>
      </div>
      <p className="hero-title myeong max-md:hidden">{hero.title}</p>
      <SeatRail key={`${today?.day}${part?.sitting.id}`} seats={seats} taken={part ? (part.late ? Array.from({ length: seats.count }, (_, index) => index + 1) : part.taken) : null} picked={picked} onPick={tonight.pick} className="hero-rail" />
      <Bar tonight={tonight} />
    </section>
  )
}

/** 어느 저녁의 카운터인지와 예약 단추 */
function Bar({ tonight }: { tonight: Tonight }) {
  const { today, part, picked, full, isToday, before, after, show } = tonight
  const query = today && part ? `day=${today.day}&part=${part.sitting.id}` : ''
  const said = !part ? '' : full ? '추가 인원은 전화 문의' : part.late ? '예약 마감' : part.free ? `빈자리 ${part.free}석` : '만석'
  return (
    <div className="hero-bar">
      <div className="flex items-center max-md:justify-between">
        <Button type="button" variant="plain" size="none" className={cn(arrow, '-ml-3')} disabled={!before} onClick={() => before && show({ day: before, part: part?.sitting.id ?? null })} aria-label="이전 날짜"><ChevronLeftIcon className="size-5" /></Button>
        <p className="min-w-20 text-center text-label md:min-w-30 md:text-body font-medium whitespace-nowrap tabular-nums">{today ? `${isToday ? '오늘 ' : ''}${shortDay(today.day)} ${WEEKDAYS[weekday(today.day)]}` : ''}</p>
        <Button type="button" variant="plain" size="none" className={arrow} disabled={!after} onClick={() => after && show({ day: after, part: part?.sitting.id ?? null })} aria-label="다음 날짜"><ChevronRightIcon className="size-5" /></Button>
      </div>
      <div role="radiogroup" aria-label="부" className="flex gap-4 max-md:justify-end md:gap-6">
        {today?.parts.map(({ sitting }) => {
          const on = sitting.id === part?.sitting.id
          return <Button key={sitting.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} onClick={() => show({ day: today.day, part: sitting.id })} className={cn('h-11 text-label whitespace-nowrap tabular-nums md:text-body', on ? 'font-semibold underline decoration-1 underline-offset-8' : 'font-normal text-soft-foreground', focusRing)}>{sitting.name} {clock(sitting.startsAt)}</Button>
        })}
      </div>
      <p aria-live="polite" className="text-label whitespace-nowrap max-md:col-span-2 max-md:pb-2 max-md:text-center lg:text-body">{said}</p>
      <Link href={picked.length ? `/reserve?${query}&seats=${picked.join('-')}` : `/reserve${query && part?.free ? `?${query}` : ''}`} className={cn(inkButton, 'max-md:col-span-2 max-md:h-12 md:ml-auto md:max-lg:px-3')}>
        {picked.length ? `${seatLabel(picked)} 선택 확인` : part?.free ? '자리 고르기' : '다른 날짜 보기'}
      </Link>
    </div>
  )
}
