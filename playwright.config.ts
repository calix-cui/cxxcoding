import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  webServer: {
    command: 'npm run build && npm run preview',
    url: baseURL,
  },
  use: {
    baseURL,
    channel: process.platform === 'darwin' ? 'chrome' : undefined,
  },
  projects: [
    { name: '桌面', use: { viewport: { width: 1440, height: 900 } } },
    { name: '手机', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
})
