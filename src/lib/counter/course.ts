import type { Course, Ingredient, SeatAvoid, Step } from './types'

/**
 * 못 먹는 재료에 맞춰 코스 한 점이 어떻게 나가는지.
 * same 은 그대로, less 는 빼고, swap 은 다른 것으로, cannot 은 바꿔 드릴 수 없음.
 */
export type StepPlan = { step: Step; state: 'same' | 'less' | 'swap' | 'cannot'; name: string; because: string[] }

type Food = Pick<Course, 'steps' | 'ingredients'>
const hit = (uses: string[], avoid: Ingredient[]) => avoid.filter(({ id }) => uses.includes(id))

/**
 * 코스가 바뀌는 점을 정하는 유일한 곳. 화면, 견본, 서버가 모두 이 함수를 쓴다.
 * 빼면 되는 재료(고추냉이)는 이름 뒤에 '없이'를 붙이고, 나머지는 못 먹는 재료가 하나도 들지 않은 첫 번째 대신 내는 것으로 바꾼다.
 */
export function planCourse({ steps, ingredients }: Food, avoidIds: string[]): StepPlan[] {
  const avoid = ingredients.filter(({ id }) => avoidIds.includes(id))
  const [remove, replace] = [avoid.filter((item) => item.remove), avoid.filter((item) => !item.remove)]
  return steps.map((step): StepPlan => {
    const names = (list: Ingredient[]) => list.map(({ name }) => name)
    const because = names(hit(step.uses, avoid))
    if (!because.length) return { step, state: 'same', name: step.name, because }
    const choice = [step, ...step.swaps].find(({ uses }) => !hit(uses, replace).length)
    if (!choice) return { step, state: 'cannot', name: step.name, because: names(hit(step.uses, replace)) }
    const without = names(hit(choice.uses, remove))
    const name = without.length ? `${choice.name}, ${without.join('·')} 없이` : choice.name
    return { step, state: choice === step ? 'less' : 'swap', name, because }
  })
}

/** 하나만 골라도 바꿔 드릴 수 없는 재료인지 */
export const isFixed = (course: Food, id: string): boolean => planCourse(course, [id]).some(({ state }) => state === 'cannot')

/** 자리마다 고른 것 때문에 받을 수 없으면 까닭을, 받을 수 있으면 null 을 준다. */
export function avoidProblem(course: Food, avoid: Record<string, string[]>, seats: number[]): string | null {
  for (const [seat, ids] of Object.entries(avoid)) {
    if (!ids.length) continue
    if (!seats.includes(Number(seat)) || ids.some((id) => !course.ingredients.some((item) => item.id === id))) return '못 먹는 재료를 다시 골라 주세요.'
    const stuck = planCourse(course, ids).find(({ state }) => state === 'cannot')
    if (stuck) return `${seat}번 자리: ${stuck.because.join(', ')} 없이는 낼 수 없는 코스가 있어요(${stuck.step.name}). 예약하기 전에 전화해 주세요.`
  }
  return null
}

/** 예약에 남기고 주방장에게 전하는 모양으로 바꾼다. 못 먹는 것이 없는 자리는 빠진다. */
export function readAvoid(course: Food, avoid: Record<string, string[]>, seats: number[]): SeatAvoid[] {
  return seats.flatMap((seat) => {
    const ids = avoid[seat] ?? []
    if (!ids.length) return []
    return [{
      seat,
      names: course.ingredients.filter(({ id }) => ids.includes(id)).map(({ name }) => name),
      changes: planCourse(course, ids).filter(({ state }) => state !== 'same').map(({ step, name }) => ({ step: step.name, to: name })),
    }]
  })
}

/** 바뀌는 점을 사람이 읽는 줄로 묶는다. 빼기만 하는 코스는 한 줄에 모은다. */
export function changeLines(changes: SeatAvoid['changes']): string[] {
  const less = Map.groupBy(changes.filter(({ step, to }) => to.startsWith(`${step}, `)), ({ step, to }) => to.slice(step.length + 2))
  return [
    ...changes.filter(({ step, to }) => !to.startsWith(`${step}, `)).map(({ step, to }) => `${step} → ${to}`),
    ...[...less].map(([how, list]) => `${how}: ${list.map(({ step }) => step).join(', ')}`),
  ]
}
