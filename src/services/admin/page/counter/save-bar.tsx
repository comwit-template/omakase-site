'use client'

import { Button } from '@/lib/components/ui/button'

export function SaveBar({ busy, error }: { busy: boolean; error: string | null }) {
  return (
    <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
      {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
      <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
    </div>
  )
}
