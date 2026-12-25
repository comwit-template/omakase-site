'use server'

import { dayLabel, kstToday, weekday } from '@/lib/booking'
import { sittingSchema } from '@/lib/counter'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { counterAction, recordId } from '@/server/counter'
import { bookingRepository, sittingRepository } from '@/server/repository'
import type { AdminSittingAPI } from '../types'

const _save: AdminSittingAPI['save'] = (id, sitting) =>
  counterAction(async () => {
    await requireAdmin()
    const input = sittingSchema.parse(sitting)
    // 같은 자리를 이어 쓰므로 한 요일에 두 부가 겹치면 안 된다.
    const clash = (await sittingRepository.findAll({ active: true })).find(
      (other) => input.active && other.id !== id && other.week.some((open, day) => open && input.week[day]) && other.startsAt < input.startsAt + input.minutes && input.startsAt < other.startsAt + other.minutes,
    )
    if (clash) throw new ActionError(`${clash.name}의 시간과 겹쳐요. 시각이나 요일을 바꿔 주세요.`)
    if (id === null) {
      await sittingRepository.create(input)
      return
    }
    const sittingId = recordId.parse(id)
    const lost = (await bookingRepository.upcoming(kstToday(), sittingId)).find(({ day }) => !input.active || !input.week[weekday(day)])
    if (lost) throw new ActionError(`${dayLabel(lost.day)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 바꿔 주세요.`)
    if (!(await sittingRepository.update(sittingId, input))) throw new ActionError('부를 찾지 못했어요.')
  })

export const save = createAction(_save)
