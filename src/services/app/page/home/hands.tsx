'use client'

import type { Counter } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { Photo } from '@/services/app/_components'

/** 주방장의 손. 휴대폰에서는 옆으로 넘긴다. */
export function Hands({ hands }: { hands: Counter['hands'] }) {
  if (!hands.length) return null
  return (
    <section aria-label="주방장의 손" className="pt-24 md:pt-40">
      <ul className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:scroll-px-10 sm:gap-5 sm:px-10">
        {hands.map(({ name, text, image }, index) => (
          <li key={name} className={cn('w-[68vw] shrink-0 snap-start sm:w-[38vw] lg:w-auto lg:shrink', index % 2 ? 'lg:flex-[1] lg:pt-28' : 'lg:flex-[1.25]')}>
            <Photo image={image} alt="" sizes="(min-width: 1024px) 24vw, 68vw" className="aspect-[4/5] w-full" />
            <p className="mt-3.5 text-body font-medium">{name}</p>
            {text ? <p className="mt-0.5 text-label text-pretty text-soft-foreground">{text}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
