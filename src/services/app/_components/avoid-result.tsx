import { planCourse, type Course } from '@/lib/counter'
import { cn } from '@/lib/utils'

/** 고른 재료로 무엇이 달라지는지 한 문장으로 알려 준다. 바꿀 수 없으면 예약하기 전에 전화를 권한다. */
export function AvoidResult({ course, avoid, phone, booking, className }: { course: Course; avoid: string[]; phone: string; /** 예약하는 중이면 예약하라는 말을 뺀다. */ booking?: boolean; className?: string }) {
  const plan = planCourse(course, avoid)
  const stuck = plan.filter(({ state }) => state === 'cannot')
  const changed = plan.filter(({ state }) => state === 'less' || state === 'swap')
  return (
    <p aria-live="polite" className={cn('min-h-12 text-body text-pretty', !avoid.length && 'text-muted-foreground', className)}>
      {stuck.length ? (
        <><span className="font-medium text-vermilion">{[...new Set(stuck.flatMap(({ because }) => because))].join(', ')} 없이는 {stuck.length}가지를 낼 수 없어요.</span> 예약하기 전에 <a href={`tel:${phone}`} className="whitespace-nowrap tabular-nums underline underline-offset-4">{phone}</a>번으로 전화해 주세요.</>
      ) : changed.length ? `${changed.length}가지를 바꿔서 내요.${booking ? '' : ' 예약할 때 자리마다 알려 주시면 주방장에게 전해요.'}` : '고르면 바뀌는 코스가 아래에 표시돼요.'}
    </p>
  )
}
