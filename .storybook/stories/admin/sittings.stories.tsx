import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminSittings from '../../../src/services/admin/page/sittings'

const meta = {
  id: 'admin-sittings',
  title: '어드민/부와 시각',
  component: AdminSittings,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.sittings } } },
} satisfies Meta<typeof AdminSittings>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click((await canvas.findAllByRole('button', { name: / 고치기$/ }))[0])
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
