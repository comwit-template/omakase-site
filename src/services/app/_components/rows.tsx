import { cn } from '@/lib/utils'

/** 이름과 글이 나란한 줄. 안내, 오시는 길, 취소 기준에 쓴다. */
export function Rows({ rows, className }: { rows: { title: string; text: string }[]; className?: string }) {
  return (
    <dl className={cn('border-t border-foreground', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="grid gap-x-6 gap-y-1 border-b border-border py-4 sm:grid-cols-[11rem_1fr]">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="text-body text-pretty whitespace-pre-line text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}
