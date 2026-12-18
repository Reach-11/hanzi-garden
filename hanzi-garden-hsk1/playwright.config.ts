import { defineConfig } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'

const baseURL = 'http://127.0.0.1:3479'
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm run start -- --port 3479',
    env: { HANZI_DATA_DIR: join(tmpdir(), 'hanzi-e2e-' + randomUUID()) },
    url: baseURL,
    reuseExistingServer: false,
  },
})
