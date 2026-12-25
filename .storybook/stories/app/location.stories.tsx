import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import LocationPage from '../../../src/services/app/page/location'

const meta = {
  id: 'app-location',
  title: '사용자/오시는 길',
  component: LocationPage,
  parameters: { nextjs: { navigation: { pathname: '/location' } } },
} satisfies Meta<typeof LocationPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
