import LoginPage from '../../pageobjects/login.page.ts'
import InventoryPage from '../../pageobjects/inventory.page.ts'

describe('Swag Labs - product catalog', () => {
    beforeEach(async () => {
        await LoginPage.open()
        await LoginPage.loginAs('standard_user', 'secret_sauce')
    })

    it('catalog shows all six products', async () => {
        const names = await InventoryPage.productNames()
        expect(names).toHaveLength(6)
        for (const name of names) {
            expect(name.trim()).not.toBe('')
        }
    })

    it('sorting by name reverses the catalog order', async () => {
        const original = await InventoryPage.productNames()
        await InventoryPage.sortBy('Name (Z to A)')
        const sorted = await InventoryPage.productNames()
        expect(sorted).toEqual([...original].reverse())
    })

    it('adding a product increments the cart badge', async () => {
        expect(await InventoryPage.cartCount()).toBe(0)
        await InventoryPage.addToCart('Sauce Labs Backpack')
        expect(await InventoryPage.cartCount()).toBe(1)
    })

    it('prices are displayed in USD currency format', async () => {
        const prices = await InventoryPage.productPrices()
        expect(prices).toHaveLength(6)
        for (const price of prices) {
            expect(price.startsWith('$')).toBe(true)
        }
    })
})
