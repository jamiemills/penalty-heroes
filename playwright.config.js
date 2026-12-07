'use strict';

const { defineConfig, devices } = require('@playwright/test');

const port = Number(process.env.PENALTY_TEST_PORT || 4322);

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 45000,
  expect: {
    timeout: 10000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,
      animations: 'disabled'
    }
  },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }]
  ],
  use: {
    baseURL: 'http://127.0.0.1:' + port,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 12000,
    navigationTimeout: 20000,
    locale: 'en-AU',
    timezoneId: 'Australia/Sydney'
  },
  webServer: {
    command: 'node test/helpers/test-server.js',
    url: 'http://127.0.0.1:' + port + '/api/health',
    reuseExistingServer: false,
    timeout: 30000
  },
  projects: (function () {
    const projects = [
      {
        name: 'chromium',
        use: { ...devices['Desktop Chrome'] }
      }
    ];
    if (process.env.PLAYWRIGHT_WEBKIT === '1') {
      projects.push({
        name: 'webkit',
        use: { ...devices['Desktop Safari'] },
        grep: /@webkit/
      });
    }
    return projects;
  })()
});
