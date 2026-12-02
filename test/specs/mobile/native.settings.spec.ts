/**
 * Native Android smoke test via Appium (UiAutomator2) - runs on a real
 * device or emulator against the built-in Settings app, so no app build
 * is required. Only executes through wdio.android.conf.ts (gated by
 * scripts/check-mobile.js: adb device online + appium installed).
 */
describe('Android native - Settings app smoke test', () => {
    it('launches the Settings app as the active package', async () => {
        expect(await browser.getCurrentPackage()).toBe('com.android.settings')
    })

    it('renders native TextViews on the settings screen', async () => {
        const firstText = await $('android=new UiSelector().className("android.widget.TextView")')
        await expect(firstText).toBeDisplayed()
    })

    it('returns the platform name reported by the device', async () => {
        const capabilities = await browser.getSession()
        expect(String(capabilities.platformName)).toBe('Android')
    })
})
