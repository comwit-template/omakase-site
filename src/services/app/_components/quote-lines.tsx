import { won, type Quote } from '@/lib/counter'
import { cn } from '@/lib/utils'

/** 값 내역과 총액, 그 가운데 먼저 내는 예약금. 예약과 예약 확인이 함께 쓴다. */
export function QuoteLines({ lines, total, deposit, className }: Quote & { className?: string }) {
  return (
    <dl className={cn('border-t border-foreground', className)}>
      {lines.map(({ label, detail, amount }) => (
        <div key={label} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-border py-3.5">
          <dt className="text-body">{label}<span className="mt-0.5 block text-caption text-muted-foreground tabular-nums">{detail}</span></dt>
          <dd className="text-body tabular-nums">{won(amount)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-4">
        <dt className="text-body font-medium">총액</dt>
        <dd aria-live="polite" className="text-title-lg font-semibold tabular-nums">{won(total)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pt-1.5 text-label text-soft-foreground">
        <dt>이 가운데 먼저 내는 예약금</dt>
        <dd className="tabular-nums">{won(deposit)}</dd>
      </div>
    </dl>
  )
}
