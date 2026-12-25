'use server'

import { avoidProblem, bookingCode, bookingSchema, quote, readAnswers, readAvoid, seatProblem } from '@/lib/counter'
import { ActionError, createAction } from '@/lib/utils'
import { counterAction, presentBooking, readCalendar, readCounter, readSittings } from '@/server/counter'
import { bookingRepository, questionRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  counterAction(async () => {
    const { sittingId, day, seats, avoid, total, deposit, answers, healthAgreed, name, phone, memo } = bookingSchema.parse(request)
    const [counter, sittings, questions] = await Promise.all([readCounter(), readSittings(), questionRepository.findAll()])
    const { course } = counter
    const problem = seatProblem(counter, sittings, await readCalendar(counter, day), { day, sittingId, seats }) ?? avoidProblem(course, avoid, seats)
    if (problem) throw new ActionError(problem)
    // 값은 손님이 보낸 것을 믿지 않고 다시 계산한다. 본 값과 다르면 받지 않는다.
    const price = quote(course, seats.length)
    if (price.total !== total || price.deposit !== deposit) throw new ActionError('그 사이 값이 바뀌었어요. 화면을 새로 열어 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([bookingRepository.countSince(since, phone), bookingRepository.countSince(since)])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    const sitting = sittings.find(({ id }) => id === sittingId)!
    const people = readAvoid(course, avoid, seats)
    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create({
      name, phone, memo,
      code: bookingCode(),
      sittingId,
      sittingName: sitting.name,
      day,
      startsAt: sitting.startsAt,
      minutes: sitting.minutes,
      seats: JSON.stringify(seats),
      avoid: JSON.stringify(people),
      healthAgreed: healthAgreed && people.length > 0,
      answers: JSON.stringify(read.answers),
      lines: JSON.stringify(price.lines),
      total: price.total,
      deposit: price.deposit,
      refunds: JSON.stringify(course.refunds),
    })
    if (!id) throw new ActionError('방금 다른 분이 그 자리를 예약했어요. 다른 자리를 골라 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
