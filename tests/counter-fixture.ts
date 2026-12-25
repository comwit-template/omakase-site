import type { Ingredient, SittingInput, Step } from '@/lib/counter'
import { sampleData } from '@/lib/sample-counter'

/** 예약 규칙 테스트가 쓰는 식당. 견본을 우리 식당으로 바꿔도 규칙 테스트는 그대로 돈다. */
const image = sampleData.counter.location.image
const step = (id: string, uses: string[], swaps: Step['swaps'] = []): Step => ({ id, name: id, text: '', image, uses, swaps })
const ingredient = (id: string, remove = false): Ingredient => ({ id, name: id, note: '', remove })
const every = Array.from({ length: 7 }, () => true)
const sitting = (slug: string, name: string, startsAt: number): SittingInput & { slug: string } => ({ slug, name, startsAt, minutes: 120, week: every, active: true })

/** 여덟 자리, 날마다 이른 부(18:00)와 늦은 부(21:00). 한 번에 네 명까지. */
export const counterFixture: typeof sampleData = {
  counter: {
    ...sampleData.counter,
    seats: { count: 8, gaps: [], party: 4, notes: [] },
    course: {
      name: '코스', text: '', price: 100000, deposit: 30000,
      steps: [
        step('새우초밥', ['새우', '와사비'], [{ name: '조개초밥', uses: ['조개', '와사비'] }, { name: '오이말이', uses: [] }]),
        step('흰살초밥', ['와사비']),
        step('간장국', ['간장']),
        step('조개국', ['조개'], [{ name: '무국', uses: [] }]),
      ],
      ingredients: [ingredient('새우'), ingredient('조개'), ingredient('와사비', true), ingredient('간장')],
      refunds: [{ days: 3, percent: 0 }, { days: 1, percent: 10 }, { days: 0, percent: 30 }],
    },
    booking: { lead: 60, months: 2 },
    closures: [],
  },
  sittings: [sitting('early', '이른 부', 1080), sitting('late', '늦은 부', 1260)],
  questions: [
    { id: 'why', label: '특별한 날', kind: 'choice', options: ['생일', '그냥'], required: true },
    { id: 'from', label: '오시는 곳', kind: 'text', options: [], required: false },
  ],
}
