import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.e2e.ts',
  timeout: 45000,
  expect: { timeout: 8000 },
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4178/',
    channel:
      process.platform === 'win32' &&
      !process.env.CI &&
      existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
        ? 'chrome'
        : undefined,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4178 --strictPort',
    url: 'http://127.0.0.1:4178/',
    reuseExistingServer: false,
    timeout: 90000,
  },
})
