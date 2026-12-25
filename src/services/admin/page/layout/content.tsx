'use client'

import { CalendarDaysIcon, ClockIcon, HouseIcon, ListIcon, ListOrderedIcon, UserRoundCogIcon } from '@comwit/ui/icons'

import { BrandMark } from '@/lib/components/brand-mark'
import { adminRoutes } from '@/lib/admin-routes'
import { useAdminUser } from '@/services/admin/state/user'
import { AdminShell, type AdminNavGroup } from '@/services/admin/_components'

const navGroups: AdminNavGroup[] = [
  {
    label: '예약',
    items: [
      { label: '예약', href: adminRoutes.dashboard, icon: ListIcon },
      { label: '자리 막기', href: adminRoutes.seats, icon: CalendarDaysIcon },
    ],
  },
  {
    label: '식당',
    items: [
      { label: '코스와 재료', href: adminRoutes.course, icon: ListOrderedIcon },
      { label: '부와 시각', href: adminRoutes.sittings, icon: ClockIcon },
      { label: '식당 정보', href: adminRoutes.counter, icon: HouseIcon },
    ],
  },
  {
    label: '설정',
    items: [{ label: '내 계정', href: adminRoutes.account, icon: UserRoundCogIcon }],
  },
]

const adminBrand = <BrandMark className="text-title-lg text-foreground" />

/** Keep user subscriptions and UI in children of the hydration adapter. */
export function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = useAdminUser((state) => ({
    me: state.me.data,
    actions: state.actions,
  }))

  async function handleSignOut() {
    await adminUser.actions.signOut()
  }

  if (!adminUser.me) return null

  return (
    <AdminShell
      brand={adminBrand}
      navGroups={navGroups}
      homeHref={adminRoutes.dashboard}
      onSignOut={handleSignOut}
      breadcrumbRoot="관리"
    >
      {children}
    </AdminShell>
  )
}
