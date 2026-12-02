import { faker } from '@faker-js/faker'
import LoginPage from '../../pageobjects/login.page.ts'
import InventoryPage from '../../pageobjects/inventory.page.ts'
import CheckoutPage from '../../pageobjects/checkout.page.ts'

/**
 * Runs ONLY on the mobile-web capability (Pixel 7 device emulation) -
 * the desktop capabilities exclude this directory. Proves the app is
 * usable on a phone-sized viewport: burger menu, catalog and a full
 * compact purchase journey.
 */
describe('Mobile web - Swag Labs on a phone viewport', () => {
    it('renders the emulated phone viewport (Pixel 7 metrics: 412x915)', async () => {
        await browser.url('/')
        const size = await browser.getWindowSize()
        expect(size.width).toBeLessThanOrEqual(430)
    })

    it('navigation uses the burger menu instead of a sidebar', async () => {
        await browser.url('/')
        await $('#react-burger-menu-btn').waitForDisplayed()
        await $('#react-burger-menu-btn').click()
        await $('#react-burger-cross-btn').waitForDisplayed()
    })

    it('completes a compact purchase journey on the phone viewport', async () => {
        await LoginPage.open()
        await LoginPage.loginAs('standard_user', 'secret_sauce')

        await InventoryPage.addToCart('Sauce Labs Backpack')
        await InventoryPage.addToCart('Sauce Labs Fleece Jacket')
        expect(await InventoryPage.cartCount()).toBe(2)

        const cart = await InventoryPage.openCart()
        const checkout = await cart.startCheckout()
        await checkout.fillInformation(
            faker.person.firstName(),
            faker.person.lastName(),
            faker.location.zipCode())
        await checkout.finishOrder()
        await expect(CheckoutPage.confirmationHeader).toHaveText(
            expect.stringContaining('Thank you for your order'))
    })
})
