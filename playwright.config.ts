import { defineConfig, devices } from '@playwright/test'

process.env.ARCHIVE_COMPATIBILITY_FIXTURES = '1'

const productionPort = Number(process.env.PLAYWRIGHT_PORT ?? 4174)
const compatibilityPort = Number(process.env.PLAYWRIGHT_COMPAT_PORT ?? productionPort + 1)
const productionUrl = `http://127.0.0.1:${productionPort}`
const compatibilityUrl = `http://127.0.0.1:${compatibilityPort}`
const suppliedBuild = process.env.PLAYWRIGHT_RELEASE_DIR
// Only the public shell can exercise the account and protected-content boundary.
// Keep explicit candidate runs on the exact supplied artifacts.
const publicPort = productionPort + 3
const publicUrl = `http://127.0.0.1:${publicPort}`
const publicDir = `dist-ssr/public-soft-launch-${publicPort}`
const publicSpecs = /(?:public-chapter(?:1-playthrough|-boundary)|v14-google|v15-local-sync|v15-platform|v151-runtime)\.spec\.ts$/
const splitPublic = !suppliedBuild || !!process.env.PLAYWRIGHT_PUBLIC_DIR
if(splitPublic)process.env.PLAYWRIGHT_QA_OPENING='1'
const historyPort = productionPort + 2
const historyDir = `dist-ssr/trace-history-${historyPort}`
const historyUrl = `http://127.0.0.1:${historyPort}`
const productionBuild = suppliedBuild ?? `dist-ssr/playwright-${productionPort}`
const preview = `npm run preview -- --outDir ${JSON.stringify(productionBuild)} --host 127.0.0.1 --port ${productionPort} --strictPort`

export default defineConfig({
  timeout: 90_000,
  testDir: './tests/e2e',
  use: { ...devices['Pixel 7'], channel: 'chrome' },
  projects: [
    { name: 'production', grep: /@production/, testIgnore: splitPublic ? publicSpecs : [], use: { baseURL: productionUrl, actionTimeout: 15_000 } },
    ...(splitPublic?[{ name:'public', testMatch:publicSpecs, grep:/@production/, use:{baseURL:publicUrl,actionTimeout:15_000} }]:[]),
    { name: 'compatibility', grepInvert: /@production|@trace-history/, use: { baseURL: compatibilityUrl } },
    { name: 'trace-history', grep: /@trace-history/, use: { baseURL: historyUrl, actionTimeout: 15_000 } },
  ],
  webServer: [
    ...(splitPublic?[{
      command: 'node scripts/package-v151.mjs --qa-opening && ' +
        (process.env.PLAYWRIGHT_PUBLIC_DIR?'':`npx vite build --configLoader native --mode public-soft-launch --outDir ${publicDir} && `) +
        `npm run preview -- --outDir ${JSON.stringify(process.env.PLAYWRIGHT_PUBLIC_DIR||publicDir)} --host 127.0.0.1 --port ${publicPort} --strictPort`,
      url:publicUrl, reuseExistingServer:false, timeout:180_000,
      // Exercise the real sync path against intercepted OAuth and in-memory
      // database fixtures only. Never inherit a live project from .env.
      env:{VITE_FINAL_RELEASE:'true',VITE_CLOUD_REGISTRATION_ENABLED:'true',
        VITE_SUPABASE_URL:'https://greyhaven.invalid',VITE_SUPABASE_ANON_KEY:'sb_publishable_local_fixture'},
    }]:[]),
    {
      command: `npx vite build --configLoader native --mode compatibility-qa --outDir ${historyDir} && npm run preview -- --outDir ${historyDir} --host 127.0.0.1 --port ${historyPort} --strictPort`,
      env: { VITE_FINAL_RELEASE: 'false', VITE_GAME_PLAYTEST: 'false', VITE_CLOUD_REGISTRATION_ENABLED: 'false' },
      url: historyUrl,
      reuseExistingServer: false,
      timeout: 180_000,
    },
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
