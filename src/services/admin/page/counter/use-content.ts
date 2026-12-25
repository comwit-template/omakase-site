'use client'

import { useState } from 'react'
import { counterSchema, questionsSchema, type Counter } from '@/lib/counter'
import type { CounterContent, EditedQuestion } from '@/services/admin/state/counter'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', seats: '자리', hands: '손', materials: '재료 사진', places: '공간', chef: '주방장', caution: '날것과 알레르기',
  origins: '원산지', guides: '이용 안내', booking: '예약 받기', closures: '쉬는 날', location: '오시는 길', contact: '연락처',
}
const COURSE: Record<string, string> = { price: '값', deposit: '예약금', refunds: '취소 기준', steps: '코스 순서', ingredients: '못 먹는 재료' }
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

/** 식당 정보와 코스 화면이 함께 쓰는 고치는 중인 내용. 저장할 때는 늘 한 벌을 통째로 보낸다. */
export function useContent(initial: CounterContent, onSave: (content: CounterContent) => Promise<void>) {
  const [counter, setCounter] = useState(initial.counter)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Counter>) => {
    setError(null)
    setCounter((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'seats' | 'course' | 'chef' | 'caution' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Counter[K]>) => {
    setError(null)
    setCounter((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = counterSchema.safeParse(counter)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      const [first, second] = issue.path.map(String)
      return setError(`${(first === 'course' ? COURSE[second] : PLACES[first]) ?? '코스'}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ counter: parsed.data, questions: asked.data })
  }
  return { counter, questions, setQuestions, error, put, set, submit }
}
