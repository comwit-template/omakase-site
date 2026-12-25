import { planCourse, type Course, type StepPlan } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

const NOTE: Record<Exclude<StepPlan['state'], 'same'>, string> = { less: '빼고', swap: '바꿔서', cannot: '바꿀 수 없어요' }

/**
 * 나오는 차례대로 이어 붙인 코스. 사진이 모두 같은 나무 위에 있어 틈 없이 놓으면 긴 카운터 하나로 보인다.
 * 못 먹는 재료가 있으면 바뀌는 점만 흐려지고 대신 나가는 것의 이름이 나온다.
 */
export function CourseBoard({ course, avoid, compact, className }: { course: Course; avoid: string[]; compact?: boolean; className?: string }) {
  return (
    <ol aria-label="코스 순서" className={cn('course-board', compact && 'course-board-compact', className)}>
      {planCourse(course, avoid).map(({ step, state, name }, index) => (
        <li key={step.id} data-state={state} className="relative overflow-hidden bg-secondary">
          <Photo image={step.image} alt="" sizes={compact ? '(min-width: 1024px) 17vw, 34vw' : '(min-width: 1024px) 17vw, (min-width: 640px) 25vw, 50vw'} className={cn('aspect-square w-full transition-opacity duration-500', state === 'swap' && 'opacity-30', state === 'cannot' && 'opacity-15')} />
          <div className={cn('absolute inset-x-0 top-0 flex items-start gap-2', compact ? 'p-2.5 sm:p-4' : 'p-4')}>
            <span aria-hidden="true" className="latin w-4 shrink-0 text-caption leading-5 text-soft-foreground sm:text-label sm:leading-5">{index + 1}</span>
            <p aria-live="polite" className={cn('min-w-0 leading-5', compact ? 'text-label sm:text-body sm:leading-5' : 'text-body leading-5')}>
              {state === 'same' ? <span className="font-medium">{name}</span> : (
                <>
                  {state !== 'swap' ? null : <span className="block text-caption text-soft-foreground line-through decoration-1">{step.name}</span>}
                  <span className="font-semibold text-vermilion">{state === 'cannot' ? step.name : name}</span>
                  <span className={state === 'cannot' ? 'mt-0.5 block text-caption text-vermilion' : 'sr-only'}>{NOTE[state]}</span>
                </>
              )}
            </p>
          </div>
          {!compact && state === 'same' && step.text ? <p className="absolute inset-x-0 bottom-0 p-4 text-caption text-soft-foreground max-sm:hidden">{step.text}</p> : null}
        </li>
      ))}
    </ol>
  )
}
