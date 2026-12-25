'use server'

import { dayLabel, kstToday } from '@/lib/booking'
import { closureOn, counterSchema, questionsSchema } from '@/lib/counter'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, counterAction } from '@/server/counter'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminCounterAPI } from '../types'

const _save: AdminCounterAPI['save'] = (content) =>
  counterAction(async () => {
    await requireAdmin()
    const [counter, questions] = [counterSchema.parse(content.counter), questionsSchema.parse(content.questions)]
    assertUploaded(counter)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸거나, 예약된 자리를 없애지 않게 한다.
    const upcoming = await bookingRepository.upcoming(kstToday())
    const closed = upcoming.find(({ day }) => closureOn(counter, day) !== null)
    if (closed) throw new ActionError(`${dayLabel(closed.day)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    const gone = upcoming.find(({ seats }) => seats.some((seat) => seat > counter.seats.count))
    if (gone) throw new ActionError(`${dayLabel(gone.day)}에 ${Math.max(...gone.seats)}번 자리 예약이 있어요. 예약을 옮긴 뒤 자리 수를 줄여 주세요.`)
    await siteRepository.save(counter)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
