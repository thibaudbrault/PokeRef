import { defineConfig, devices } from '@playwright/test';

const PORT = 3005;
// Another server to test, e.g. a Vercel preview deployment:
// PLAYWRIGHT_BASE_URL=https://<preview-url> pnpm test:e2e
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: `./src/tests`,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? `github` : `list`,
  use: {
    baseURL: BASE_URL ?? `http://localhost:${PORT}`,
    trace: `on-first-retry`,
  },
  projects: [{ name: `chromium`, use: { ...devices[`Desktop Chrome`] } }],
  // Runs the production build: run `pnpm build` first
  webServer: BASE_URL
    ? undefined
    : {
        command: `pnpm start -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
      },
});
