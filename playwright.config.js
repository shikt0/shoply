import { defineConfig } from '@playwright/test';
// Local test servers must bypass any corporate or sandbox HTTP proxy.
process.env.NO_PROXY = [process.env.NO_PROXY, '127.0.0.1', 'localhost'].filter(Boolean).join(',');
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:5188',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npm run demo',
      url: 'http://127.0.0.1:4000/api/health',
      timeout: 180000,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: process.env.PLAYWRIGHT_PRODUCTION
        ? 'npm run preview -w client -- --port 5188'
        : 'npm run dev -w client',
      url: 'http://127.0.0.1:5188',
      timeout: 60000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
