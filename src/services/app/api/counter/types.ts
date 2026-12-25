import type { CounterView } from '@/lib/counter'

export interface CounterAPI {
  /** 식당 정보, 부, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<CounterView>
}
