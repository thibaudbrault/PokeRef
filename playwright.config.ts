import { defineConfig, devices } from '@playwright/test';

const PORT = 3005;

export default defineConfig({
  testDir: `./src/tests`,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? `github` : `list`,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: `on-first-retry`,
  },
  projects: [{ name: `chromium`, use: { ...devices[`Desktop Chrome`] } }],
  // Runs the production build: run `pnpm build` first
  webServer: {
    command: `pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
