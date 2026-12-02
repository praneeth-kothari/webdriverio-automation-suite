import { androidDeviceOnline } from './test/helpers/device.ts'
import type { Options } from '@wdio/types'

/**
 * Native Android suite via Appium (UiAutomator2) - runs against the
 * built-in Settings app so no app build is needed. npm scripts gate this
 * config behind scripts/check-mobile.js (adb device online + appium
 * installed); when the gate fails the suite skips gracefully.
 */
const DEVICE = process.env.ANDROID_DEVICE || 'emulator-5554'
const APP_PACKAGE = process.env.APP_PACKAGE || 'com.android.settings'
const APP_ACTIVITY = process.env.APP_ACTIVITY || '.Settings'

export const config: Options.Testrunner = {
    runner: 'local',
    specs: ['./test/specs/mobile/native.settings.spec.ts'],
    maxInstances: 1,
	capabilities: [{
	    // UiAutomator2 driver, Android, built-in Settings app
	    platformName: 'Android',
	    'appium:automationName': 'UiAutomator2',
	    'appium:deviceName': DEVICE,
	    'appium:udid': DEVICE,
	    'appium:appPackage': APP_PACKAGE,
	    'appium:appActivity': APP_ACTIVITY,
	    'appium:noReset': true,
	    'appium:newCommandTimeout': 240,
	    'appium:adbExecTimeout': 60000,
	    'appium:uiautomator2ServerInstallTimeout': 60000,
	    'appium:printBase64Log': false,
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
        if (!androidDeviceOnline()) {
            throw new Error(
                '[android] no device/emulator online - start one (or connect a device)'
                + ' and rerun: npm run test:android')
        }
        console.log(`[android] device: ${DEVICE} | app: ${APP_PACKAGE}`)
    },
}
