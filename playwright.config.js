const {defineConfig, devices} = require('@playwright/test');

module.exports = defineConfig({
    testDir : './tests',
    use: {
        baseURL : 'http://localhost:8000/',
        trace: 'on-first-retry',
        video: 'retain-on-failure',
    },
    projects:[
        {name: 'chromium', use: { ...devices['Desktop Chrome'] } },

    ],
    reporter: [
        ['list'],
        ['html', { outputFolder: 'playwright-report', open: 'never' }]
    ],
});