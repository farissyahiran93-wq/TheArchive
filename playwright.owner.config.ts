import { defineConfig,devices } from '@playwright/test'
import { randomBytes } from 'node:crypto'
process.env.ARCHIVE_QA_CODE ??= randomBytes(24).toString('hex')
const baseURL='http://127.0.0.1:4397'
export default defineConfig({
  testDir:'tests/e2e',testMatch:'v13-three-episodes.spec.ts',grep:/owner checkpoint/,
  timeout:1200000,fullyParallel:true,workers:3,
  use:{...devices['Pixel 7'],channel:'chrome',baseURL,actionTimeout:20000},
  webServer:{command:'node scripts/private-owner-qa.mjs',url:baseURL,reuseExistingServer:false}
})
