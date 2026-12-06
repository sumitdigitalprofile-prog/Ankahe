import { defineConfig, devices } from '@playwright/test'

process.env.ANKAHE_TEST_PORT ??= String(41000 + Math.floor(Math.random() * 12000))
process.env.ANKAHE_TEST_MAILBOX ??= '.mongo-test/mail-' + process.env.ANKAHE_TEST_PORT
const origin = 'http://127.0.0.1:' + process.env.ANKAHE_TEST_PORT

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 40_000,
  use: { baseURL: origin, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', testMatch: ['reading.spec.ts', 'workflows.spec.ts'], use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', testMatch: ['reading.spec.ts', 'workflows.spec.ts'], use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium', channel: 'chrome' } },
    { name: 'audit', testMatch: ['audit-api.spec.ts', 'audit-browser.spec.ts'], use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'edge', testMatch: 'audit-engines.spec.ts', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    { name: 'firefox', testMatch: 'audit-engines.spec.ts', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testMatch: 'audit-engines.spec.ts', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: { command: 'node tests/start-api.mjs', url: origin + '/api/health', timeout: 120_000 },
})
