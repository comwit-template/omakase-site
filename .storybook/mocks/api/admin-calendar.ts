import { fn } from 'storybook/test'
import { daysFrom } from '../../../src/lib/booking'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data, dayOf } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({ now: data.now, count: data.content.counter.seats.count, days: daysFrom(from, to).map(dayOf) })),
  block: fn<AdminCalendarAPI['block']>(async ({ days, ...block }) => {
    data.blocks.push(...days.map((day) => ({ ...block, day, id: `${block.sittingId}${day}${block.seats.join()}` })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (ids) => {
    data.blocks = data.blocks.filter(({ id }) => !ids.includes(id))
  }),
} satisfies AdminCalendarAPI
