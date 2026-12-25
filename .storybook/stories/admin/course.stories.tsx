import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminCourse from '../../../src/services/admin/page/course'

const meta = {
  id: 'admin-course',
  title: '어드민/코스와 재료',
  component: AdminCourse,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.course } } },
} satisfies Meta<typeof AdminCourse>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
