import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { watch: { ignored: ['**/dist-ssr/**', '**/android/**', '**/.npm-cache/**', '**/.gradle-user-home/**', '**/test-results/**'] } },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tests/e2e/**', '**/test-results/**'],
  },
})
