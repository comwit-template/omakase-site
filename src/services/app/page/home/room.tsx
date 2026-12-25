'use client'

import Link from 'next/link'
import type { Counter } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, heading, Photo, textLink } from '@/services/app/_components'

/** 카운터 전체를 화면 끝까지 */
export function Room({ places }: { places: Counter['places'] }) {
  const [first] = places
  if (!first) return null
  return (
    <section className="pt-24 md:pt-40">
      <Photo image={first.image} alt={first.name} sizes="100vw" className="aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-[2/1]" />
      <div className={cn(container, 'flex flex-wrap items-end justify-between gap-x-10 gap-y-2 pt-7 md:pt-10')}>
        <h2 className={heading}>{first.text || first.name}</h2>
        <Link href="/space" className={textLink}>공간과 주방장 보기</Link>
      </div>
    </section>
  )
}
