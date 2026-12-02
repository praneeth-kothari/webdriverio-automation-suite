import Page from './page.ts'

class CartPage extends Page {
    get itemNames() {
        return $$('.inventory_item_name')
    }

    get checkoutButton() {
        return $('#checkout')
    }

    async itemNamesText() {
        await $('.cart_list').waitForExist()             // cart fully rendered
        const elements = await this.itemNames
        return elements.map((el) => el.getText())
    }

    async removeItem(productName: string) {
        const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        await $(`#remove-${slug}`).click()
    }

    async startCheckout() {
        await this.checkoutButton.click()
        return (await import('./checkout.page.ts')).default
    }
}

export default new CartPage()
