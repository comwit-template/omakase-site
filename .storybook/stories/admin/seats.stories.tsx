import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminSeats from '../../../src/services/admin/page/seats'

const meta = {
  id: 'admin-seats',
  title: '어드민/자리 막기',
  component: AdminSeats,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.seats } } },
} satisfies Meta<typeof AdminSeats>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Picked: Story = {
  name: '날짜 고르기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '다음 달' }))
    await userEvent.click((await canvas.findAllByRole('button', { name: /^\d+월 \d+일.*예약/ })).at(-1)!)
    await expect(await canvas.findByRole('button', { name: '자리 막기' })).toBeVisible()
  },
}
