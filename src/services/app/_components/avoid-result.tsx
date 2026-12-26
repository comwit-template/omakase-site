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
        <><span className="font-medium text-vermilion">{[...new Set(stuck.flatMap(({ because }) => because))].join(', ')} 없이 준비할 수 없는 메뉴가 {stuck.length}가지 있습니다.</span> 예약하기 전에 <a href={`tel:${phone}`} className="whitespace-nowrap tabular-nums underline underline-offset-4">{phone}</a>로 문의해 주세요.</>
      ) : changed.length ? `${changed.length}가지 메뉴가 바뀝니다.${booking ? '' : ' 예약 시 자리별로 재료를 다시 선택해 주세요.'}` : '피해야 할 재료를 고르면 아래에서 대체 메뉴를 확인할 수 있습니다.'}
    </p>
  )
}
