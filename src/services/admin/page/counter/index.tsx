'use client'

import { ContentPage } from './content-page'
import { CounterForm } from './counter-form'

export default function AdminCounter() {
  return <ContentPage title="식당 정보" Form={CounterForm} />
}
