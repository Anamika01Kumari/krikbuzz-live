import {defineConfig} from '@playwright/test'
export default defineConfig({
  timeout:120000,
  workers:1,
  use:{baseURL:process.env.E2E_URL || 'http://localhost:5174', browserName:'chromium'},
  expect:{timeout:15000}
})
