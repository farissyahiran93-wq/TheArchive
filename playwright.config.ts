import { defineConfig, devices } from '@playwright/test'

process.env.ARCHIVE_COMPATIBILITY_FIXTURES = '1'

const productionPort = Number(process.env.PLAYWRIGHT_PORT ?? 4174)
const compatibilityPort = Number(process.env.PLAYWRIGHT_COMPAT_PORT ?? productionPort + 1)
const productionUrl = `http://127.0.0.1:${productionPort}`
const compatibilityUrl = `http://127.0.0.1:${compatibilityPort}`
const suppliedBuild = process.env.PLAYWRIGHT_RELEASE_DIR
const productionBuild = suppliedBuild ?? `dist-ssr/playwright-${productionPort}`
const preview = `npm run preview -- --outDir ${JSON.stringify(productionBuild)} --host 127.0.0.1 --port ${productionPort} --strictPort`

export default defineConfig({
  timeout: 90_000,
  testDir: './tests/e2e',
  use: { ...devices['Pixel 7'], channel: 'chrome' },
  projects: [
    { name: 'production', grep: /@production/, use: { baseURL: productionUrl, actionTimeout: 15_000 } },
    { name: 'compatibility', grepInvert: /@production/, use: { baseURL: compatibilityUrl } },
  ],
  webServer: [
    {
      command: suppliedBuild ? preview : `npm run build -- --outDir ${JSON.stringify(productionBuild)} && ${preview}`,
      env: { VITE_FINAL_RELEASE: 'true', VITE_CLOUD_REGISTRATION_ENABLED: process.env.V12_LIVE_TEST === '1' ? 'true' : 'false' },
      url: productionUrl,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run dev -- --mode compatibility-qa --host 127.0.0.1 --port ${compatibilityPort} --strictPort`,
      env: { VITE_CLOUD_REGISTRATION_ENABLED: 'false' },
      url: compatibilityUrl,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
})
