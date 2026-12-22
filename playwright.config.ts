import { defineConfig } from '@playwright/test';
const url = process.env.URL ?? 'http://localhost:4173/unavidacontigo/';
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.ts', timeout: 100_000, workers: 5, fullyParallel: true, retries: 0, reporter: 'line',
  use: { actionTimeout: 8_000, baseURL: url, channel: 'chrome', viewport: { width: 1000, height: 620 } },
  webServer: process.env.URL ? undefined : { command: 'node tests/servidor.mjs', url, reuseExistingServer: true },
});
