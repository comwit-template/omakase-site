'use client'

import { useState } from 'react'
import { PlusIcon } from '@comwit/ui/icons'
import { clock, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { SittingInput } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard } from '@/services/admin/_components'
import { useAdminSitting } from '@/services/admin/state/sitting'
import { SittingForm } from './sitting-form'

const blank = (): SittingInput => ({ name: '', startsAt: 1080, minutes: 120, week: [false, true, true, true, true, true, true], active: true })

export default function AdminSittings() {
  const sitting = useAdminSitting((state) => ({ sittings: state.sittings.load() }))
  const [editing, setEditing] = useState<{ id: string | null; sitting: SittingInput } | null>(null)
  const { data, isSuccess, isError, error } = sitting.sittings
  return (
    <AdminPage>
      <AdminPageHeader title="부와 시각" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, sitting: blank() })}><PlusIcon /> 부 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className={cn(adminCard, 'divide-y divide-border')}>
        {!isSuccess && !isError ? [0, 1].map((index) => <li key={index} className="p-6"><Skeleton className="h-14 w-full" /></li>) : null}
        {data.map(({ id, ...item }) => (
          <li key={id} className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5 sm:p-6', !item.active && 'bg-secondary')}>
            <div>
              <h2 className="text-title-lg">{item.name} <span className="font-normal tabular-nums">{clock(item.startsAt)} – {clock((item.startsAt + item.minutes) % 1440)}</span>{item.active ? null : <span className="ml-2 text-label font-normal text-muted-foreground">숨김</span>}</h2>
              <p className="mt-1 text-label text-soft-foreground">{[1, 2, 3, 4, 5, 6, 0].filter((day) => item.week[day]).map((day) => WEEKDAYS[day]).join(' · ')}</p>
            </div>
            <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, sitting: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
          </li>
        ))}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-lg">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.sitting.name} 고치기` : '부 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <SittingForm key={editing.id} id={editing.id} initial={editing.sitting} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
