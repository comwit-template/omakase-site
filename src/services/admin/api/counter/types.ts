import type { Counter, QuestionInput } from '@/lib/counter'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type CounterContent = { counter: Counter; questions: EditedQuestion[] }

export interface AdminCounterAPI {
  find: () => Promise<CounterContent>
  save: (content: CounterContent) => Promise<void>
}
