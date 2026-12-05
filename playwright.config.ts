import { defineConfig, devices } from '@playwright/test'

process.env.ANKAHE_TEST_PORT ??= String(41000 + Math.floor(Math.random() * 12000))
process.env.ANKAHE_TEST_MAILBOX ??= '.mongo-test/mail-' + process.env.ANKAHE_TEST_PORT
const origin = 'http://127.0.0.1:' + process.env.ANKAHE_TEST_PORT

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 40_000,
  use: { baseURL: origin, channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testMatch: ['reading.spec.ts', 'workflows.spec.ts'], use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: { command: 'node tests/start-api.mjs', url: origin + '/api/health', timeout: 120_000 },
})
