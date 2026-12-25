import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import SpacePage from '../../../src/services/app/page/space'

const meta = {
  id: 'app-space',
  title: '사용자/공간과 주방장',
  component: SpacePage,
  parameters: { nextjs: { navigation: { pathname: '/space' } } },
} satisfies Meta<typeof SpacePage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
