import { faker } from '@faker-js/faker'
import LoginPage from '../../pageobjects/login.page.ts'
import InventoryPage from '../../pageobjects/inventory.page.ts'

describe('Swag Labs - end-to-end purchase journey', () => {
    it('login, add two items, checkout with synthetic customer data', async () => {
        await LoginPage.open()
        await LoginPage.loginAs('standard_user', 'secret_sauce')

        await InventoryPage.addToCart('Sauce Labs Backpack')
        await InventoryPage.addToCart('Sauce Labs Bike Light')
        expect(await InventoryPage.cartCount()).toBe(2)

        const cart = await InventoryPage.openCart()
        expect(await cart.itemNamesText()).toEqual(
            expect.arrayContaining(['Sauce Labs Backpack', 'Sauce Labs Bike Light']))

        const checkout = await cart.startCheckout()
        await checkout.fillInformation(
            faker.person.firstName(),
            faker.person.lastName(),
            faker.location.zipCode())

        const subtotal = await checkout.subtotal.getText()
        expect(subtotal).toContain('39.98')

        const confirmation = await checkout.finishOrder()
        expect(confirmation).toContain('Thank you for your order')
    })
})
