import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/browser',
  timeout: 60000,
  workers: 3,
  updateSnapshots: 'none',
  snapshotPathTemplate: '{testDir}/../visual/{arg}{ext}',
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
    name: browserName,
    use: { browserName },
    testIgnore: browserName === 'chromium' && process.platform === 'win32' ? [] : ['**/visual.spec.js'],
  })),
  webServer: {
    command: 'node tools/serve.js',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
})
