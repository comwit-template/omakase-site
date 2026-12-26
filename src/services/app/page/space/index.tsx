'use client'

import { seatCount } from '@/lib/counter'
import { cn } from '@/lib/utils'
import { container, display, heading, Photo } from '@/services/app/_components'
import { useCounter } from '@/services/app/state/counter'

export default function SpacePage() {
  const counter = useCounter((state) => ({ view: state.view.suspend() }))
  if (!counter.view.data) return null
  const { places, chef, hands, materials, seats } = counter.view.data.counter
  const [first, ...rest] = places
  const [hand, ...others] = hands
  return (
    <div className="pb-24 md:pb-40">
      <div className={cn(container, 'pt-8 pb-10 md:pt-16 md:pb-16')}>
        <h1 className={display}>카운터 하나, {seatCount(seats.count)}</h1>
      </div>
      {first ? <Photo image={first.image} alt={first.name} eager sizes="100vw" className="aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-[2/1]" /> : null}
      {first?.text ? <p className={cn(container, 'pt-4 text-body text-soft-foreground')}>{first.text}</p> : null}
      {rest.length ? (
        <ul className={cn(container, 'grid gap-x-10 gap-y-14 pt-20 md:pt-32 lg:grid-cols-12')}>
          {rest.map(({ name, text, image }, index) => (
            <li key={name} className={['lg:col-span-7', 'lg:col-span-5 lg:self-end', 'lg:col-span-6 lg:col-start-4'][index % 3]}>
              <Photo image={image} alt={name} sizes="(min-width: 1024px) 58vw, 100vw" className="aspect-[3/2] w-full" />
              <h2 className="mt-4 text-title-md font-medium">{name}</h2>
              {text ? <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <section className={cn(container, 'grid items-end gap-x-10 gap-y-10 pt-24 md:pt-40 lg:grid-cols-12')}>
        {hand ? <Photo image={hand.image} alt="주방장의 손" sizes="(min-width: 1024px) 42vw, 100vw" className="aspect-[4/5] w-full lg:col-span-5" /> : null}
        <div className="lg:col-span-6 lg:col-start-7 lg:pb-6">
          <h2 className={heading}>{chef.name || chef.text ? `주방장 ${chef.name}` : '주방장의 손'}</h2>
          {chef.text ? <p className="mt-4 max-w-lg text-body text-pretty text-soft-foreground">{chef.text}</p> : null}
          {others.length ? (
            <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5">
              {others.map(({ name, text, image }) => <Tall key={name} name={name} text={text} image={image} />)}
            </ul>
          ) : null}
        </div>
      </section>
      {materials.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className={heading}>재료</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:mt-12 lg:grid-cols-4">
            {materials.map(({ name, text, image }) => <Tall key={name} name={name} text={text} image={image} />)}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function Tall({ name, text, image }: { name: string; text: string; image: React.ComponentProps<typeof Photo>['image'] }) {
  return (
    <li>
      <Photo image={image} alt="" sizes="(min-width: 1024px) 24vw, 50vw" className="aspect-[4/5] w-full" />
      <p className="mt-3 text-body font-medium">{name}</p>
      {text ? <p className="mt-0.5 text-label text-pretty text-soft-foreground">{text}</p> : null}
    </li>
  )
}
