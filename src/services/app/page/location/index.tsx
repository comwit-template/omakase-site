'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, display, Photo, Rows } from '@/services/app/_components'
import { useCounter } from '@/services/app/state/counter'

export default function LocationPage() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  if (!counter.view.data) return null
  const { location, contact, koreanName } = counter.view.data.counter
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'pt-8 pb-10 md:pt-16 md:pb-14')}><h1 className={display}>오시는 길</h1></div>
      <div className="mx-auto grid max-w-[1800px] gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-0">
        <Photo image={location.image} alt={`${koreanName}로 들어오는 문`} eager sizes="(min-width: 1024px) 58vw, 100vw" className="aspect-[3/2] w-full" />
        <div className="px-5 sm:px-10 lg:pl-16">
          <p className="text-title-md font-medium text-pretty">{location.address}</p>
          <p className="mt-6 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? <Button asChild variant="outline" className={line}><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button> : null}
            <Button asChild variant="outline" className={line}><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
          </p>
          <Rows rows={location.guides} className="mt-10" />
        </div>
      </div>
    </div>
  )
}

const line = 'h-12 bg-transparent px-5 text-body font-normal tabular-nums'

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      className={line}
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사하지 못했습니다. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
