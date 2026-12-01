import { defineConfig, devices } from '@playwright/test'

process.env.ARCHIVE_COMPATIBILITY_FIXTURES = '1'
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4174)
const staticCompatibilityBuild = process.env.PLAYWRIGHT_STATIC_COMPAT === '1'
const releaseBuild = process.env.PLAYWRIGHT_RELEASE_DIR
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  timeout: 90_000,
  testDir: './tests/e2e',
  testIgnore: releaseBuild ? [] : '**/canonical-campaign.spec.ts',
  use: { baseURL, ...devices['Pixel 7'], channel: 'chrome', ...(releaseBuild ? { actionTimeout: 15_000 } : {}) },
  webServer: { command: releaseBuild
    ? `npm run preview -- --outDir ${JSON.stringify(releaseBuild)} --host 127.0.0.1 --port ${port} --strictPort`
    : staticCompatibilityBuild
    ? `npm run preview -- --outDir dist/browser-compat --host 127.0.0.1 --port ${port} --strictPort`
    : `npm run dev -- --mode compatibility-qa --host 127.0.0.1 --port ${port} --strictPort`, url: baseURL, reuseExistingServer: !releaseBuild && !staticCompatibilityBuild && !process.env.CI && !process.env.PLAYWRIGHT_PORT, timeout: 30_000 },
})
