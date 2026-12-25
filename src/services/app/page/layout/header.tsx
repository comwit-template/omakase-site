'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Counter } from '@/lib/counter'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)

/** 이름은 왼쪽 위에 아주 작게. 첫 화면에서는 나무 위에 그대로 얹힌다. */
export function Header({ counter }: { counter: Counter }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const current = (href: string) => ({ 'aria-current': pathname === href ? ('page' as const) : undefined, className: cn(link, pathname === href && 'underline decoration-1') })
  const Name = home ? 'h1' : 'p'
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0' : 'bg-background')}>
      <div className="flex h-14 items-center justify-between gap-6 px-5 sm:px-10 md:h-20">
        <Name><Link href="/" aria-label={`${counter.name} ${counter.koreanName} 첫 화면`} className={cn('latin flex min-h-11 items-center text-[1.0625rem] leading-none whitespace-nowrap md:text-[1.1875rem]', focusRing)}>{counter.name}</Link></Name>
        <nav aria-label="주요 메뉴" className="flex items-center gap-7 whitespace-nowrap lg:gap-9">
          <ul className="flex gap-7 max-md:hidden lg:gap-9">
            {menu.map(({ href, label }) => <li key={href}><Link href={href} {...current(href)}>{label}</Link></li>)}
          </ul>
          <Link href="/booking" {...current('/booking')}>예약 확인</Link>
          <Link href="/reserve" className={cn(link, 'max-md:hidden', pathname === '/reserve' && 'underline decoration-1')}>자리 예약</Link>
        </nav>
      </div>
    </header>
  )
}
