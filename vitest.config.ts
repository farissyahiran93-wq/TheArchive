import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

// The isolated staging build copies src but omits test-only fixtures.
export default defineConfig(async env =>
  mergeConfig(await viteConfig(env), {
    test: { exclude: ['dist-ssr/staging-readonly/player/**'] },
  }),
)

