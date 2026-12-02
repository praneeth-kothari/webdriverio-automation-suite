import Page from './page.ts'

class InventoryPage extends Page {
    get title() {
        return $('//span[@data-test="title"]')
    }

    get itemNames() {
        return $$('.inventory_item_name')
    }

    get itemPrices() {
        return $$('.inventory_item_price')
    }

    get sortDropdown() {
        return $('select[data-test="product-sort-container"]')
    }

    get cartBadge() {
        return $('.shopping_cart_badge')
    }

    get inventoryList() {
        return $('.inventory_list')   // unique container - strict-mode safe
    }

    async productNames() {
        await this.inventoryList.waitForExist()   // catalog fully rendered
        const elements = await this.itemNames
        // NOTE: the element array's map is async (returns a Promise) in WDIO 10
        return elements.map((el) => el.getText())
    }

    async productPrices() {
        await this.inventoryList.waitForExist()
        const elements = await this.itemPrices
        return elements.map((el) => el.getText())
    }

    async sortBy(visibleText: string) {
        await this.sortDropdown.selectByVisibleText(visibleText)
    }

    async addToCart(productName: string) {
        const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        await $(`#add-to-cart-${slug}`).click()
    }

    async cartCount() {
        const badges = await $$('.shopping_cart_badge')
        return badges.length === 0 ? 0 : parseInt(await badges[0].getText(), 10)
    }

    async openCart() {
        await $('.shopping_cart_link').click()
        return (await import('./cart.page.ts')).default
    }
}

export default new InventoryPage()
