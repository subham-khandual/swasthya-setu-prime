const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.PW_PORT || 4176);

module.exports = defineConfig({
  testDir: './tests/e2e/playwright',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'node tests/e2e/serve-frontend.js',
    url: `http://127.0.0.1:${PORT}`,
    env: { ...process.env, PORT: String(PORT) },
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
