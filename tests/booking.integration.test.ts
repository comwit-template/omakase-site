import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, takenSeats } from '@/server/db/schema'
import { counterFixture } from './counter-fixture'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedCounter } from '../scripts/seed/counter'
import { addDays, kstToday, weekday } from '@/lib/booking'
import { partKey, quote, seatDays, type BookingInput, type Counter, type Sitting } from '@/lib/counter'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminCounter } from '@/services/admin/api/counter'
import { adminMedia } from '@/services/admin/api/media'
import { adminSitting } from '@/services/admin/api/sitting'
import { booking } from '@/services/app/api/booking'
import { counter } from '@/services/app/api/counter'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }
const ALL_SEATS = [1, 2, 3, 4, 5, 6, 7, 8]

let close: () => void
let early: Sitting
let late: Sitting
let phone = 0

/** 화면에서 보내는 것과 같은 신청. 사흘 뒤 이른 부가 기본이다. */
async function request(seats: number[], change: Partial<BookingInput> = {}): Promise<BookingInput> {
  const { questions, counter: info } = await counter.find()
  const { total, deposit } = quote(info.course, seats.length)
  return {
    sittingId: early.id, day: day(3), seats, avoid: {}, total, deposit,
    name: '김결',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])),
    agreed: true, healthAgreed: false, termsAgreed: true,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
const takenRows = async () => (await context.db!.select().from(takenSeats)).map(({ day: on, sittingId, seat }) => `${on}|${sittingId}|${seat}`).sort()
const takenOn = async (offset = 3, sitting = early) => ((await booking.calendar()).taken[partKey(day(offset), sitting.id)] ?? []).sort()
/** 관리자가 식당 정보를 고친다. */
async function editCounter(change: (info: Counter) => Partial<Counter>) {
  const content = await adminCounter.find()
  await adminCounter.save({ ...content, counter: { ...content.counter, ...change(content.counter) } })
}

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedCounter(uploads, counterFixture)
  const { sittings } = await counter.find()
  ;[early, late] = sittings
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 자리를 두 사람이 잡을 수 없다', () => {
  it('같은 자리를 원하는 요청 열 개가 동시에 와도 하나만 저장한다', async () => {
    const inputs = await Promise.all(Array.from({ length: 10 }, () => request([3, 4])))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/방금 다른 분|방금 찬/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenRows()).toEqual([3, 4].map((seat) => `${day(3)}|${early.id}|${seat}`))
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 한 자리만 겹친 예약을 통째로 되돌린다', async () => {
    const row = (code: string, seats: number[]) => ({
      code, sittingId: early.id, sittingName: '이른 부', day: day(3), startsAt: 1080, minutes: 120, seats: JSON.stringify(seats), avoid: '[]', healthAgreed: false,
      name: '김결', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 0, deposit: 0, refunds: '[]',
    })
    // 두 요청은 4번에서만 겹친다.
    const made = await Promise.all([bookingRepository.create(row('AAAA-AAAA', [2, 3, 4])), bookingRepository.create(row('BBBB-BBBB', [4, 5]))])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절한 예약은 예약 줄도, 겹치지 않은 나머지 자리도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect([3, 2]).toContain((await takenRows()).length)
    await expect(bookingRepository.create(row('CCCC-CCCC', [7, 8]))).resolves.toBeTruthy()
  })
  it('한 자리라도 걸치면 하나만, 떨어져 있으면 동시에 와도 모두 받는다', async () => {
    const apart = await Promise.all([request([1, 2]), request([3, 4, 5]), request([6]), request([7, 8])])
    await expect(Promise.all(apart.map((input) => booking.create(input)))).resolves.toHaveLength(4)
    expect(await takenOn()).toEqual(ALL_SEATS)
    const crossing = await Promise.all([request([1, 2, 3], { day: day(4) }), request([3, 4], { day: day(4) }), request([2], { day: day(4) })])
    const results = await Promise.allSettled(crossing.map((input) => booking.create(input)))
    const seats = await takenOn(4)
    expect(new Set(seats).size).toBe(seats.length)
    expect(results.some(({ status }) => status === 'fulfilled')).toBe(true)
    expect(results.some(({ status }) => status === 'rejected')).toBe(true)
  })
  it('같은 자리라도 다른 부와 다른 날에는 받는다', async () => {
    await book([3, 4])
    await expect(book([3, 4], { sittingId: late.id })).resolves.toMatchObject({ sittingName: '늦은 부', start: 1260 })
    await expect(book([3, 4], { day: day(4) })).resolves.toBeTruthy()
    await expect(book([4, 5])).rejects.toThrow('방금 찬')
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request([3, 4])
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block({ sittingId: early.id, days: [day(3)], seats: ALL_SEATS, reason: '' })])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
})

describe('받을 수 있는 자리만 서버가 받는다', () => {
  it('없는 자리, 너무 많은 인원, 지난 날, 너무 먼 날을 거절한다', async () => {
    await expect(book([8, 9])).rejects.toThrow('자리를 다시')
    await expect(book([1, 2, 3, 4, 5])).rejects.toThrow('4명까지')
    await expect(book([])).rejects.toThrow('앉을 자리를')
    await expect(book([1], { day: day(-1) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book([1], { day: day(90) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book([1], { day: '2026-02-30' })).rejects.toThrow('날짜를 골라')
    await expect(book([1], { sittingId: 'none' })).rejects.toThrow('쉬는 날')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('같은 자리를 두 번 적어 보내도 한 자리로 센다', async () => {
    await expect(booking.create({ ...(await request([3])), seats: [3, 3] })).resolves.toMatchObject({ seats: [3], total: 100000 })
  })
  it('쉬는 날에는 받지 않고 달력에도 쉼으로 나온다', async () => {
    await editCounter(() => ({ closures: [{ day: day(3), name: '점검' }, { day: day(4).slice(5), name: '문 연 날' }] }))
    for (const offset of [3, 4]) await expect(book([1], { day: day(offset) })).rejects.toThrow('쉬는 날')
    await expect(book([1], { day: day(5) })).resolves.toBeTruthy()
    const { counter: info, sittings } = await counter.find()
    expect(seatDays(info, sittings, await booking.calendar()).slice(3, 6).map(({ state }) => state)).toEqual(['closed', 'closed', 'open'])
  })
  it('동의, 필수 질문, 전화번호를 확인한다', async () => {
    await expect(book([1], { agreed: false as true })).rejects.toThrow('개인정보')
    await expect(book([1], { termsAgreed: false as true })).rejects.toThrow('취소 기준')
    await expect(book([1], { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book([1], { phone: '1234' })).rejects.toThrow('전화번호')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (const seat of [1, 2, 3, 4, 5]) await book([seat], { phone: '010-1111-1111' })
    await expect(book([6], { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 자리 번호만 있고 이름, 재료, 막은 까닭은 없다', async () => {
    await book([1], { name: '비밀손님', avoid: { 1: ['새우'] }, healthAgreed: true })
    await adminCalendar.block({ sittingId: early.id, days: [day(3)], seats: [5], reason: '비밀사정' })
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toMatch(/비밀|새우/)
    expect(await takenOn()).toEqual([1, 5])
    expect(Object.keys(calendar).sort()).toEqual(['now', 'taken', 'until'])
  })
})

describe('못 먹는 재료', () => {
  it('자리마다 적은 재료와 바뀌는 코스를 주방장이 본다', async () => {
    const made = await book([3, 4], { avoid: { 4: ['새우', '와사비'] }, healthAgreed: true })
    const avoid = [{ seat: 4, names: ['새우', '와사비'], changes: [{ step: '새우초밥', to: '조개초밥, 와사비 없이' }, { step: '흰살초밥', to: '흰살초밥, 와사비 없이' }] }]
    expect(made.avoid).toEqual(avoid)
    expect((await adminBooking.find(made.id))!.avoid).toEqual(avoid)
    const [sheet] = (await adminCalendar.find(day(3), day(4))).days
    expect(sheet.parts.find(({ id }) => id === early.id)!.seats.map(({ seat, booking: who }) => [seat, who!.avoid])).toEqual([[3, []], [4, ['새우', '와사비']]])
    const [row] = await context.db!.select().from(bookings)
    expect(row.healthConsentedAt).toBeInstanceOf(Date)
  })
  it('바꿀 수 없는 재료, 고르지 않은 자리, 동의하지 않은 신청은 서버도 받지 않는다', async () => {
    await expect(book([3], { avoid: { 3: ['간장'] }, healthAgreed: true })).rejects.toThrow('간장')
    await expect(book([3], { avoid: { 5: ['새우'] }, healthAgreed: true })).rejects.toThrow('다시 골라')
    await expect(book([3], { avoid: { 3: ['새우'] } })).rejects.toThrow('동의가 필요')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('적은 것이 없으면 건강 정보 동의를 남기지 않는다', async () => {
    await book([3], { healthAgreed: true })
    const [row] = await context.db!.select().from(bookings)
    expect(row.healthConsentedAt).toBeNull()
  })
  it('코스를 바꿔도 이미 받은 예약에는 그때 전한 내용이 남는다', async () => {
    const made = await book([3], { avoid: { 3: ['새우'] }, healthAgreed: true })
    await editCounter(({ course }) => ({ course: { ...course, steps: course.steps.slice(1) } }))
    expect((await adminBooking.find(made.id))!.avoid).toEqual(made.avoid)
  })
})

describe('값과 취소 기준', () => {
  it('화면이 보낸 값이 다르면 받지 않고, 값을 올려도 받은 예약은 그대로다', async () => {
    await expect(book([1, 2], { total: 1 })).rejects.toThrow('값이 바뀌었어요')
    await expect(book([1, 2], { deposit: 1 })).rejects.toThrow('값이 바뀌었어요')
    const made = await book([1, 2])
    expect(made).toMatchObject({ total: 200000, deposit: 60000, refunds: counterFixture.counter.course.refunds })
    const seen = await request([3])
    await editCounter(({ course }) => ({ course: { ...course, price: 200000, refunds: [{ days: 0, percent: 15 }] } }))
    await expect(booking.create(seen)).rejects.toThrow('값이 바뀌었어요')
    expect(await adminBooking.find(made.id)).toMatchObject({ total: made.total, lines: made.lines, refunds: made.refunds })
  })
  it('권하는 비율을 넘는 위약금은 관리자도 저장할 수 없다', async () => {
    await expect(editCounter(({ course }) => ({ course: { ...course, deposit: 50000 } }))).rejects.toThrow('40%까지')
    await expect(editCounter(({ course }) => ({ course: { ...course, refunds: [{ days: 0, percent: 50 }] } }))).rejects.toThrow('40%까지')
  })
})

describe('예약의 상태', () => {
  it('신청한 분은 예약번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book([1])
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book([2])
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book([2])).resolves.toBeTruthy()
  })
  it('취소하면 자리가 다시 열리고, 그 사이 한 자리라도 찼으면 되살릴 수 없다', async () => {
    const first = await book([3, 4])
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect(await takenRows()).toHaveLength(0)
    const second = await book([4, 5])
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    expect(await takenOn()).toEqual([4, 5])
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    expect(await takenOn()).toEqual([3, 4])
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book([1])
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('신청한 분의 취소와 식당의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book([1, 2])
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await takenRows()).toHaveLength(status === 'cancelled' ? 0 : 2)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 예약만 완전히 지운다', async () => {
    const mine = await book([1], { name: '김보름' })
    await book([2])
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, seats: [1] }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '창가를 좋아하심')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('마친 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book([1])
    const content = await adminCounter.find()
    const [{ id, ...sitting }] = await adminSitting.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.block({ sittingId: id, days: [day(3)], seats: [5], reason: '' }),
        () => adminCalendar.unblock([id]),
        () => adminSitting.findAll(),
        () => adminSitting.save(id, sitting),
        () => adminCounter.find(),
        () => adminCounter.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('막은 자리는 예약되지 않고, 예약이 하나라도 섞이면 아무 날도 막지 않는다', async () => {
    await adminCalendar.block({ sittingId: early.id, days: [day(3), day(4)], seats: [7, 8], reason: '전화 예약' })
    await expect(book([6, 7])).rejects.toThrow('방금 찬')
    await book([1], { day: day(5) })
    await expect(adminCalendar.block({ sittingId: early.id, days: [day(6), day(5)], seats: [1, 2], reason: '' })).rejects.toThrow('예약이 있거나')
    await expect(adminCalendar.block({ sittingId: early.id, days: [day(6)], seats: [9], reason: '' })).rejects.toThrow('없는 자리')
    const { days } = await adminCalendar.find(day(3), day(7))
    const seatsOn = days.map(({ parts }) => parts.find(({ id }) => id === early.id)!.seats.map(({ seat, block, booking: who }) => [seat, block?.reason ?? who?.name]))
    expect(seatsOn).toEqual([[[7, '전화 예약'], [8, '전화 예약']], [[7, '전화 예약'], [8, '전화 예약']], [[1, '김결']], []])
    await adminCalendar.unblock([days[0].parts.find(({ id }) => id === early.id)!.seats[0].block!.id])
    await expect(book([7, 8])).resolves.toBeTruthy()
    await expect(book([7, 8], { day: day(4) })).rejects.toThrow('방금 찬')
  })
  it('모든 자리를 막으면 첫 화면과 달력에 마감이 나온다', async () => {
    for (const { id } of [early, late]) await adminCalendar.block({ sittingId: id, days: Array.from({ length: 31 }, (_, index) => day(index + 1)), seats: ALL_SEATS, reason: '공사' })
    const { counter: info, sittings } = await counter.find()
    expect(new Set(seatDays(info, sittings, await booking.calendar()).slice(1, 32).map(({ state }) => state))).toEqual(new Set(['full']))
  })
  it('예약이 남은 날은 쉬는 날로 바꾸거나, 예약된 자리를 없애거나, 부를 숨길 수 없다', async () => {
    const mine = await book([8])
    const rest = () => editCounter(() => ({ closures: [{ day: day(3), name: '쉼' }] }))
    const fewer = () => editCounter(({ seats }) => ({ seats: { ...seats, count: 7 } }))
    await expect(rest()).rejects.toThrow('예약이 있어요')
    await expect(fewer()).rejects.toThrow('8번 자리')
    const { id, ...input } = (await adminSitting.findAll())[0]
    await expect(adminSitting.save(id, { ...input, active: false })).rejects.toThrow('예약이 있어요')
    await expect(adminSitting.save(id, { ...input, week: input.week.map((open, index) => index !== weekday(day(3)) && open) })).rejects.toThrow('예약이 있어요')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(rest()).resolves.toBeUndefined()
    await expect(fewer()).resolves.toBeUndefined()
    await expect(book([8], { day: day(5) })).rejects.toThrow('자리를 다시')
  })
  it('시각을 바꿔도 받은 예약의 시각은 그대로고, 겹치는 부는 만들 수 없다', async () => {
    const mine = await book([1])
    const { id, ...input } = (await adminSitting.findAll())[0]
    await adminSitting.save(id, { ...input, startsAt: 1050 })
    expect((await adminBooking.find(mine.id))!.start).toBe(1080)
    await expect(book([2])).resolves.toMatchObject({ start: 1050 })
    await expect(adminSitting.save(null, { ...input, name: '사이', startsAt: 1160 })).rejects.toThrow('겹쳐요')
    await expect(adminSitting.save(null, { ...input, name: '점심', startsAt: 720 })).resolves.toBeUndefined()
    expect((await counter.find()).sittings.map(({ name }) => name)).toEqual(['점심', '이른 부', '늦은 부'])
  })
  it('올린 사진만 쓰고, 예약 질문을 고치면 신청에 바로 쓴다', async () => {
    const content = await adminCounter.find()
    const image = { ...content.counter.hero.image, url: 'https://other.invalid/a.webp' }
    await expect(editCounter(({ hero }) => ({ hero: { ...hero, image } }))).rejects.toThrow('올린 사진만')
    await adminCounter.save({ ...content, questions: [{ id: null, label: '몇 층에 사세요?', kind: 'text', options: [], required: true }] })
    expect((await counter.find()).questions.map(({ label }) => label)).toEqual(['몇 층에 사세요?'])
    await expect(book([1], { answers: {} })).rejects.toThrow('몇 층에')
  })
})
