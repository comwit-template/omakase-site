'use client'

import { allSeats, type Counter } from '@/lib/counter'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'

type RailProps = {
  seats: Pick<Counter['seats'], 'count' | 'gaps' | 'notes'>
  /** 찬 자리. 아직 읽지 않았으면 null */
  taken: number[] | null
  picked: number[]
  /** 없으면 보기만 하는 카운터 */
  onPick?(seat: number): void
  /** 휴대폰에서 자리 옆에 설명을 적는다. 첫 화면은 사진을 가리지 않게 번호만 둔다. */
  notes?: boolean
  /** 고른 자리에만 젓가락을 놓는다. 예약 확인에서 쓴다. */
  quiet?: boolean
  className?: string
}

/** 휴대폰에서는 카운터가 세로로 서므로 옆으로 누운 사진을 쓴다. */
function Piece({ name, className }: { name: 'rest' | 'sticks'; className: string }) {
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={`/pieces/${name}.webp`} />
      <img src={`/pieces/${name}-h.webp`} alt="" draggable={false} className={cn('seat-piece', className)} />
    </picture>
  )
}

/**
 * 카운터. 젓가락 받침 하나가 자리 하나다.
 * 빈자리에는 젓가락이 놓여 있고, 찬 자리에는 받침만 있고, 고른 자리에는 초밥 한 점이 나온다.
 * 첫 화면, 예약, 예약 확인이 같은 것을 쓴다. 넓은 화면은 가로, 휴대폰은 세로로 이어진다.
 */
export function SeatRail({ seats: { count, gaps, notes: about }, taken, picked, onPick, notes, quiet, className }: RailProps) {
  return (
    <ul className={cn('seat-rail', className)} style={{ '--seats': count } as React.CSSProperties} aria-label="카운터 자리">
      {allSeats(count).map((seat) => {
        const on = picked.includes(seat)
        const state = on ? 'picked' : !taken || quiet || taken.includes(seat) ? 'taken' : 'free'
        const note = about.find((item) => item.seat === seat)?.text
        const inside = (
          <>
            <span className="seat-number">{seat}</span>
            {notes && note ? <span className="seat-note md:sr-only">{note}</span> : null}
            <Piece name="rest" className="seat-rest" />
            <Piece name="sticks" className="seat-sticks" />
            <img src="/pieces/nigiri.webp" alt="" draggable={false} className="seat-piece seat-nigiri" />
          </>
        )
        return (
          <li key={seat} data-gap={gaps.includes(seat) || undefined} style={{ '--turn': seat } as React.CSSProperties}>
            {onPick ? (
              <button
                type="button"
                data-state={state}
                disabled={!taken || state === 'taken'}
                aria-pressed={on}
                aria-label={[`${seat}번 자리`, taken ? (on ? '고름' : state === 'free' ? '비어 있음' : '찼음') : '', note].filter(Boolean).join(', ')}
                onClick={() => onPick(seat)}
                className={cn('seat', focusRing)}
              >
                {inside}
              </button>
            ) : (
              <div data-state={state} className="seat">{inside}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
