import { kstToday, type Day } from './day'

/** 하루 안의 시각은 0시부터 센 분으로 다룬다. 17:30 은 1050. */
export type Minute = number
export type Now = { day: Day; minute: Minute }

const two = (value: number) => String(value).padStart(2, '0')

/** 1050 → '17:30' */
export const clock = (minute: Minute): string => `${two(Math.floor(minute / 60))}:${two(minute % 60)}`
/** '17:30' → 1050 */
export function minuteOf(time: string): Minute {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

/** 1050 → 오후 5:30 */
export function clockLabel(minute: Minute): string {
  const hour = Math.floor(minute / 60)
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${two(minute % 60)}`
}

/** 지금 한국 날짜와 시각. 보는 사람의 시간대를 쓰지 않는다. */
export function kstNow(now = new Date()): Now {
  const day = kstToday(now)
  return { day, minute: Math.floor((now.getTime() - Date.parse(`${day}T00:00:00+09:00`)) / 60_000) }
}

/** 120 → 2시간, 90 → 1시간 30분 */
export function lengthLabel(minutes: number): string {
  const [hour, rest] = [Math.floor(minutes / 60), minutes % 60]
  return [hour && `${hour}시간`, rest && `${rest}분`].filter(Boolean).join(' ') || '0분'
}
