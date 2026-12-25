import type { Preview } from '@storybook/nextjs-vite'
import { RootLayoutClient } from '../src/lib/layout/client'
import '@fontsource-variable/eb-garamond/wght.css'
import '@fontsource/diphylleia/400.css'
import '../src/app/globals.css'
import './preview.css'
import { withPageShell } from './stories/shell'
import { adminUser } from './mocks/api/admin-user'
import { resetData } from './mocks/api/admin-data'
import { initialUserForPage } from './mocks/session'

const preview: Preview = {
  beforeEach(context) {
    resetData()
    localStorage.removeItem('pale-cedar:sample-bookings')
    adminUser.getMe.mockReset().mockImplementation(async () =>
      initialUserForPage(context.title, context.parameters.nextjs?.navigation?.pathname),
    )
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    options: {
      storySort: {
        order: ['디자인 시스템', '사용자', '어드민', ['예약', '자리 막기', '코스와 재료', '부와 시각', '식당 정보', '내 계정', '로그인'], '*'],
      },
    },
  },
  decorators: [
    withPageShell,
    (Story, context) => (
      <RootLayoutClient key={context.id}>
        <Story />
      </RootLayoutClient>
    ),
  ],
}

export default preview
