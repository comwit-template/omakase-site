'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/course', label: '코스' },
  { href: '/space', label: '공간' },
  { href: '/guide', label: '안내' },
  { href: '/reserve', label: '자리 예약' },
]

/** 휴대폰의 아래 막대. 화면 아래에 붙여 두고 같은 높이만큼 자리를 비워 글과 단추를 가리지 않는다. 예약하는 화면은 그 화면의 단추를 대신 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid h-14 grid-cols-[1fr_1fr_1fr_1fr_1.5fr] items-stretch">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href} className="grid">
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex items-center justify-center text-label whitespace-nowrap', focusRing, 'focus-visible:ring-inset', href === '/reserve' ? 'bg-primary font-medium text-primary-foreground' : current ? 'font-semibold underline decoration-1 underline-offset-8' : 'text-soft-foreground')}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
