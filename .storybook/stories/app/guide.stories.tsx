import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import GuidePage from '../../../src/services/app/page/guide'

const meta = {
  id: 'app-guide',
  title: '사용자/이용 안내',
  component: GuidePage,
  parameters: { nextjs: { navigation: { pathname: '/guide' } } },
} satisfies Meta<typeof GuidePage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
