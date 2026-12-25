import type { Course, Quote } from './types'

export const won = (amount: number): string => `${amount.toLocaleString('ko-KR')}원`

/** 총액과 예약금을 계산하는 유일한 곳. 화면, 견본, 서버가 모두 이 함수를 쓴다. */
export function quote({ name, price, deposit }: Pick<Course, 'name' | 'price' | 'deposit'>, people: number): Quote {
  return { lines: [{ label: name, detail: `${won(price)} × ${people}명`, amount: price * people }], total: price * people, deposit: deposit * people }
}

/** 며칠 전 기준부터 당일까지, 손님이 읽는 말로 바꾼다. total 이 없으면 비율만 적는다. */
export function refundRows(refunds: Course['refunds'], total?: number): { title: string; text: string }[] {
  return [...refunds]
    .sort((a, b) => b.days - a.days)
    .map(({ days, percent }) => ({
      title: days === 0 ? '당일에 취소하거나 오지 않으면' : days === 1 ? '하루 전까지 취소하면' : `${days}일 전까지 취소하면`,
      text: percent === 0 ? '예약금을 모두 돌려드려요.' : `총액의 ${percent}%${total === undefined ? '' : `(${won(Math.round((total * percent) / 100))})`}를 빼고 돌려드려요.`,
    }))
}
