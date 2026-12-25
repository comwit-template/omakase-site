'use server'

import { createAction } from '@/lib/utils'
import { counterAction, readCalendar, readCounter } from '@/server/counter'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () => counterAction(async () => readCalendar(await readCounter()))

export const calendar = createAction(_calendar)
