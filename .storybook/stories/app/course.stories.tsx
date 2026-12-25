import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { isFixed } from '../../../src/lib/counter'
import { sampleData } from '../../../src/lib/sample-counter'
import CoursePage from '../../../src/services/app/page/course'

const meta = {
  id: 'app-course',
  title: '사용자/코스',
  component: CoursePage,
  parameters: { nextjs: { navigation: { pathname: '/course' } } },
} satisfies Meta<typeof CoursePage>

export default meta
type Story = StoryObj<typeof meta>
const { course } = sampleData.counter
const pick = (fixed: boolean) => course.ingredients.find(({ id }) => isFixed(course, id) === fixed)?.name ?? ''

export const Default: Story = { name: '기본' }
export const Changed: Story = {
  name: '못 먹는 재료를 고름',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(`^${pick(false)}`) }))
    await expect(await canvas.findByText(/가지를 바꿔서 내요/)).toBeVisible()
  },
}
export const Fixed: Story = {
  name: '바꿀 수 없는 재료를 고름',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(`^${pick(true)}`) }))
    await expect(await canvas.findByText(/낼 수 없어요/)).toBeVisible()
  },
}
