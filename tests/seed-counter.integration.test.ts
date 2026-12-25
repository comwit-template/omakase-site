import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))

import { sampleFiles, seedCounter } from '../scripts/seed/counter'
import { sampleCounterApi, sampleData } from '@/lib/sample-counter'
import { questionRepository, siteRepository, sittingRepository } from '@/server/repository'
import { booking } from '@/services/app/api/booking'
import { counter } from '@/services/app/api/counter'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 저장소 주소와 새로 붙은 부와 질문의 id 만 빼면 견본과 같아야 한다. */
const same = ({ counter: content, sittings, questions }: Awaited<ReturnType<typeof counter.find>>) =>
  JSON.parse(JSON.stringify({ content, sittings: sittings.map(({ id: _id, ...rest }) => rest), questions: questions.map(({ id: _id, ...rest }) => rest) }).replaceAll(BASE, ''))

const everything = sampleData.sittings.length + sampleData.questions.length

let close: () => void
beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  close = temporary.close
})
afterEach(() => close())

it('옮긴 뒤 손님 화면의 내용이 견본과 같다', async () => {
  expect(await seedCounter(uploads)).toEqual({ added: everything, counterKept: false })
  const [mine, theirs] = await Promise.all([counter.find(), sampleCounterApi.find()])
  expect(same(mine)).toEqual(same(theirs))
})

it('견본 예약은 옮기지 않아 모든 자리가 비어 있다', async () => {
  await seedCounter(uploads)
  expect((await booking.calendar()).taken).toEqual({})
})

it('다시 실행해도 두 번 들어가지 않고, 고치거나 지운 것을 되돌리지 않는다', async () => {
  await seedCounter(uploads)
  const { counter: content, questions } = await counter.find()
  await siteRepository.save({ ...content, koreanName: '우리 식당' })
  await questionRepository.saveAll([{ ...questions[0], label: '고친 질문' }])
  const [{ id, ...sitting }] = await sittingRepository.findAll()
  await sittingRepository.update(id, { ...sitting, name: '고친 이름', active: false })

  expect(await seedCounter(uploads)).toEqual({ added: 0, counterKept: true })
  const after = await counter.find()
  expect(after.counter.koreanName).toBe('우리 식당')
  expect(after.questions.map(({ label }) => label)).toEqual(['고친 질문'])
  expect(after.sittings).toHaveLength(sampleData.sittings.length - 1)
  expect((await sittingRepository.findAll()).find((item) => item.id === id)?.name).toBe('고친 이름')
})

it('사진을 다 올리지 못했으면 아무것도 넣지 않고, 다음 실행이 채운다', async () => {
  const missing = { ...uploads }
  delete missing[sampleFiles()[0]]
  await expect(seedCounter(missing)).rejects.toThrow('아직 올리지 않은')
  expect(await sittingRepository.findAll()).toEqual([])
  expect(await siteRepository.find()).toBeNull()
  expect(await seedCounter(uploads)).toEqual({ added: everything, counterKept: false })
})
