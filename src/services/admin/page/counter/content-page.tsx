'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminCounter, type CounterContent } from '@/services/admin/state/counter'

export type FormProps = { initial: CounterContent; busy: boolean; onSave(content: CounterContent): Promise<void> }

export function ContentPage({ title, Form }: { title: string; Form: React.ComponentType<FormProps> }) {
  const counter = useAdminCounter((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = counter.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title={title} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <Form key={JSON.stringify(data)} initial={data} busy={counter.busy} onSave={counter.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
