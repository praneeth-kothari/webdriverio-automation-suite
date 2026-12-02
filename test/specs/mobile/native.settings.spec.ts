/**
 * Native Android smoke test via Appium (UiAutomator2) - runs on a real
 * device or emulator against the built-in Settings app, so no app build
 * is required. Only executes through wdio.android.conf.ts (gated by
 * scripts/check-mobile.js: adb device online + appium installed).
 */
describe('Android native - Settings app smoke test', () => {
    before(async () => {
        await browser.execute('mobile: activateApp', { appId: 'com.android.settings' })
        await browser.waitUntil(
            async () => (await browser.getCurrentPackage()) === 'com.android.settings',
            { timeout: 10000, timeoutMsg: 'Settings app did not come to foreground' }
        )
    })

    it('launches the Settings app as the active package', async () => {
        expect(await browser.getCurrentPackage()).toBe('com.android.settings')
    })

	it('renders native TextViews on the settings screen', async () => {
	    await browser.waitUntil(
	        async () => (await $$('android=new UiSelector().className("android.widget.TextView")')).length > 0,
	        { timeout: 15000, interval: 500, timeoutMsg: 'Settings screen did not render any TextViews' }
	    )
	    const textViews = await $$('android=new UiSelector().className("android.widget.TextView")')
	    expect(textViews.length).toBeGreaterThan(0)
	    await expect(textViews[0]).toBeDisplayed()
	})

    it('returns the platform name reported by the device', async () => {
        expect(String(browser.capabilities.platformName)).toBe('Android')
    })
})