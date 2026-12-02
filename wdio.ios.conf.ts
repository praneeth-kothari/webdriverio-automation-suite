import { bootedIosSimulator } from './test/helpers/device.ts'
import type { Options } from '@wdio/types'

/**
 * Native iOS suite via Appium (XCUITest) - runs against the built-in
 * Preferences app in a booted simulator. Gated by scripts/check-ios.js
 * (macOS + booted simulator + appium); elsewhere it skips gracefully.
 */
const DEVICE = process.env.IOS_DEVICE || 'iPhone 15'
const BUNDLE_ID = process.env.APP_BUNDLE || 'com.apple.Preferences'

export const config: Options.Testrunner = {
    runner: 'local',
    specs: ['./test/specs/mobile/native.settings.spec.ts'],
    maxInstances: 1,
    capabilities: [{
        'appium:automationName': 'XCUITest',
        'appium:platformName': 'iOS',
        'appium:deviceName': DEVICE,
        'appium:bundleId': BUNDLE_ID,
        'appium:noReset': true,
    } as any],

    logLevel: 'info',
    baseUrl: 'http://127.0.0.1',
    waitforTimeout: 15000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 2,

    services: [['appium', { args: { port: 4723 } }]],
    framework: 'mocha',
    mochaOpts: { ui: 'bdd', timeout: 120000 },
    reporters: ['spec', ['allure', { outputDir: 'allure-results' }]],

    onPrepare() {
        if (process.platform !== 'darwin' || !bootedIosSimulator()) {
            throw new Error(
                '[ios] requires macOS with a booted simulator - boot one with'
                + ' xcrun simctl boot "iPhone 15" and rerun: npm run test:ios')
        }
        console.log(`[ios] device: ${DEVICE} | bundle: ${BUNDLE_ID}`)
    },
}
