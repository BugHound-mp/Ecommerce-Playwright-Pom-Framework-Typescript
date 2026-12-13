import { defineConfig, devices } from '@playwright/test';

export default defineConfig({

    testDir: './tests',

    // Run tests sequentially
    fullyParallel: false,
    workers: 1,

    // CI settings
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,

    // HTML report
    reporter: [
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never'
        }]
    ],

    // Shared browser settings
    use: {
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure'
    },

    // Browser projects
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        },
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox']
            }
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari']
            }
        }
    ]
});
