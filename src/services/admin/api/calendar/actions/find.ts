'use server'

import { daysBetween, daysFrom, isDay, kstNow, weekday } from '@/lib/booking'
import { closureOn, type SeatAvoid } from '@/lib/counter'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { counterAction, readCounter } from '@/server/counter'
import { seatRepository, sittingRepository } from '@/server/repository'
import type { AdminCalendarAPI, AdminSeat } from '../types'

const _find: AdminCalendarAPI['find'] = (from, to) =>
  counterAction(async () => {
    await requireAdmin()
    if (!isDay(from) || !isDay(to) || daysBetween(from, to) < 1 || daysBetween(from, to) > 45)
      throw new ActionError('날짜를 다시 골라 주세요.')
    const [counter, sittings, rows] = await Promise.all([readCounter(), sittingRepository.findAll(), seatRepository.findTaken(from, to)])
    const byPart = Map.groupBy(rows, ({ day, sittingId }) => `${day}|${sittingId}`)
    return {
      now: kstNow(),
      count: counter.seats.count,
      days: daysFrom(from, to).map((day) => {
        const closure = closureOn(counter, day)
        return {
          day,
          closure,
          parts: sittings.map(({ id, name, startsAt, active, week }) => ({
            id, name, startsAt, active,
            open: active && closure === null && week[weekday(day)],
            seats: (byPart.get(`${day}|${id}`) ?? [])
              .map((row): AdminSeat => ({
                seat: row.seat,
                booking: row.bookingId && row.booking
                  ? { id: row.bookingId, name: row.booking.name, status: row.booking.status, avoid: (JSON.parse(row.booking.avoid) as SeatAvoid[]).find(({ seat }) => seat === row.seat)?.names ?? [] }
                  : null,
                block: row.blockId ? { id: row.blockId, reason: row.reason ?? '' } : null,
              }))
              .sort((a, b) => a.seat - b.seat),
          })),
        }
      }),
    }
  })

export const find = createAction(_find)
