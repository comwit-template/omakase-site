'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Counter } from '@/lib/counter'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ counter }: { counter: Counter }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = counter
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto border-t border-border">
      <div className={cn(container, 'grid gap-10 pt-12 pb-10 md:pt-16 md:pb-14 lg:grid-cols-[1fr_auto]')}>
        <address className="space-y-1.5 text-label text-soft-foreground not-italic">
          <p className="latin mb-5 text-[1.1875rem] leading-none text-foreground">{counter.name}</p>
          <p>{counter.koreanName} · {location.address}</p>
          <p className="flex flex-wrap gap-x-4">
            <a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>
            {contact.email ? <span>{contact.email}</span> : null}
          </p>
          {facts.length ? <p>{facts.join(' · ')}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-7 text-label sm:flex">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline md:min-h-6">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption text-muted-foreground lg:col-span-2">견본 사이트예요. 식당과 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
    </footer>
  )
}
