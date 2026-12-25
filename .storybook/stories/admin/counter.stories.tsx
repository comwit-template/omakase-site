import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminCounter from '../../../src/services/admin/page/counter'

const meta = {
  id: 'admin-counter',
  title: '어드민/식당 정보',
  component: AdminCounter,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.counter } } },
} satisfies Meta<typeof AdminCounter>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
