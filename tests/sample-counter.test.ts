import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/counter'
import { addDays } from '@/lib/booking'
import { counterSchema, isFixed, PENALTY_LIMIT, planCourse, questionSchema, quote, recommendSeats, seatDays, sittingSchema, type BookingInput } from '@/lib/counter'
import { sampleBooking, sampleCalendar, sampleCounterApi, sampleData } from '@/lib/sample-counter'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { counter, sittings, questions } = sampleData
const { course } = counter
/** 우리 식당으로 바꾸면 채운 값과 사진이 달라지므로 견본일 때만 본다. */
const sample = counter.name === 'Pale Cedar'
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(counterSchema.safeParse(counter).error).toBeUndefined()
    for (const { slug, ...sitting } of sittings) expect(sittingSchema.safeParse(sitting).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    const pieces = ['rest', 'rest-h', 'sticks', 'sticks-h', 'nigiri'].map((name) => `/pieces/${name}.webp`)
    expect([...sampleFiles(), ...pieces, '/counter/wood.webp'].filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it.runIf(sample)('사진은 놓이는 자리의 비율에 맞는다', () => {
    const ratio = ({ width, height }: { width: number; height: number }) => width / height
    expect(ratio(counter.hero.image)).toBeCloseTo(16 / 9, 2)
    expect(ratio(counter.hero.mobileImage)).toBeCloseTo(9 / 16, 2)
    for (const { image } of course.steps) expect(ratio(image)).toBe(1)
    for (const { image } of [...counter.hands, ...counter.materials]) expect(ratio(image)).toBeCloseTo(4 / 5, 2)
    for (const image of [counter.location.image, ...counter.places.map(({ image }) => image)]) expect(ratio(image)).toBeCloseTo(3 / 2, 2)
  })
  it.runIf(sample)('원산지와 주방장은 지어내지 않고 채울 자리로 둔다', () => {
    expect(counter.origins).toEqual([])
    expect(counter.chef).toEqual({ name: '', text: '' })
    expect(counter.contact.owner).toBe('')
    expect(counter.contact.businessNumber).toBe('')
  })
  it('예약금과 위약금은 권하는 비율을 넘지 않고, 알레르기는 매장에서 다시 확인한다고 적는다', () => {
    expect(course.deposit / course.price).toBeLessThanOrEqual(PENALTY_LIMIT / 100)
    for (const { percent } of course.refunds) expect(percent).toBeLessThanOrEqual(PENALTY_LIMIT)
    expect(counter.caution.allergy).toMatch(/오신 날.*다시|오신 날.*한 번 더/)
    expect(counter.caution.raw).toMatch(/익히지 않은|날것/)
  })
  it('별점, 수상, 스승, 후기를 지어내지 않는다', () => {
    expect(JSON.stringify([counter, sittings]).match(/별점|미쉐린|미슐랭|수상|스승|사사|출신|후기|할인|최고|최초|유일|1위|\d+년 경력|언론|방송/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 코스', () => {
  it.runIf(sample)('바꿀 수 있는 재료를 무엇이든 함께 골라도 모두 대신 낼 것이 있다', () => {
    const open = course.ingredients.filter(({ id }) => !isFixed(course, id)).map(({ id }) => id)
    expect(open.length).toBeGreaterThan(5)
    for (let bits = 0; bits < 2 ** open.length; bits++) {
      const avoid = open.filter((_, index) => bits & (1 << index))
      const stuck = planCourse(course, avoid).filter(({ state }) => state === 'cannot')
      expect(stuck.map(({ step }) => step.name), avoid.join()).toEqual([])
    }
  })
  it.runIf(sample)('바꿀 수 없는 재료도 하나 넘게 있어 예약 전에 알린다', () => {
    expect(course.ingredients.filter(({ id }) => isFixed(course, id)).map(({ name }) => name)).toEqual(['날생선', '콩·밀'])
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날, 쉬는 날이 함께 있다', async () => {
    const { sittings: views } = await sampleCounterApi.find()
    for (const now of openings) {
      const days = seatDays(counter, views, sampleCalendar(now)).slice(0, 14)
      const states = days.map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [key, seats] of Object.entries(late.taken).slice(0, 60)) expect(seats, key).toEqual(early.taken[key])
  })
  it('첫 화면과 예약 화면이 모두 seatDays 로만 상태를 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['page/home/use-tonight.ts', 'page/reserve/use-draft.ts']) expect(read(file), file).toMatch(/seatDays\(counter, sittings, calendar\)/)
    for (const file of ['page/home/use-tonight.ts', 'page/home/hero.tsx', 'page/reserve/use-draft.ts', '_components/day-calendar.tsx', 'page/reserve/seat-step.tsx']) expect(read(file), file).not.toMatch(/isLate|partsOn|'마감'/)
  })
})

describe('견본 예약', () => {
  const answers = Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]]))
  async function order(people: number, change: Partial<BookingInput> = {}): Promise<BookingInput> {
    const { sittings: views } = await sampleCounterApi.find()
    for (const { day, parts } of seatDays(counter, views, await sampleBooking.calendar()).slice(1))
      for (const { sitting, taken } of parts) {
        const seats = recommendSeats(counter.seats, taken, people)
        const { total, deposit } = quote(course, people)
        if (seats) return { sittingId: sitting.id, day, seats, avoid: {}, total, deposit, name: '김결', phone: '01000000000', memo: '', answers, agreed: true, healthAgreed: false, termsAgreed: true, ...change }
      }
    throw new Error('빈자리가 없다')
  }
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 자리가 찬다', async () => {
    const input = await order(2)
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ seats: input.seats, status: 'requested', phone: '010-0000-0000', total: course.price * 2, deposit: course.deposit * 2 })
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 찬')
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('못 먹는 재료는 동의한 뒤에만, 바꿀 수 있는 것만 받는다', async () => {
    const input = await order(1)
    const [open] = course.ingredients.filter(({ id }) => !isFixed(course, id))
    const [fixed] = course.ingredients.filter(({ id }) => isFixed(course, id))
    const [seat] = input.seats
    await expect(sampleBooking.create({ ...input, avoid: { [seat]: [open.id] } })).rejects.toThrow('동의가 필요')
    await expect(sampleBooking.create({ ...input, avoid: { [seat]: [fixed.id] }, healthAgreed: true })).rejects.toThrow('전화해 주세요')
    expect((await sampleBooking.create({ ...input, avoid: { [seat]: [open.id] }, healthAgreed: true })).avoid).toMatchObject([{ seat, names: [open.name] }])
  })
  it('바뀐 값, 너무 먼 날, 동의하지 않은 신청을 받지 않는다', async () => {
    const input = await order(1)
    await expect(sampleBooking.create({ ...input, total: 1 })).rejects.toThrow('값이 바뀌었어요')
    await expect(sampleBooking.create({ ...input, day: addDays(input.day, 200) })).rejects.toThrow('아직 예약을')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
    await expect(sampleBooking.create({ ...input, termsAgreed: false as true })).rejects.toThrow('취소 기준')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleCounterApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
