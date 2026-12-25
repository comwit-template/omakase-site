'use client'

import { useCounter } from '@/services/app/state/counter'
import { Footer } from './footer'
import { Header } from './header'
import { TabBar } from './tab-bar'

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  // 실제 모드로 바꿨는데 견본을 옮기지 않은 경우뿐이다. open-counter 스킬의 순서를 지키면 나오지 않는다.
  if (!counter.view.data)
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <h1 className="text-title-lg font-light">아직 식당 정보를 넣지 않았어요.</h1>
      </main>
    )
  return (
    <div className="group/shell flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-toast bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        본문으로 바로 가기
      </a>
      <Header counter={counter.view.data.counter} />
      <main id="main" className="flex-1">{children}</main>
      <Footer counter={counter.view.data.counter} />
      <TabBar />
    </div>
  )
}
