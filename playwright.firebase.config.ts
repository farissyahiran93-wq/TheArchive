import {defineConfig,devices} from '@playwright/test'

// Start the emulators first: npm run firebase:emulators
export default defineConfig({
 testDir:'./tests/firebase',
 fullyParallel:true,
 outputDir:'dist-ssr/firebase-results',
 expect:{timeout:15000},
 use:{...devices['Pixel 7'],channel:'chrome',baseURL:'http://localhost:4398',trace:'retain-on-failure'},
 webServer:{command:'node tests/firebase/server.mjs',url:'http://localhost:4398/login',reuseExistingServer:false,timeout:60000},
})
