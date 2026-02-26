// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  // No browser needed — tests run against the local PDF file directly
  reporter: [['html', { open: 'never' }], ['list']],
});
