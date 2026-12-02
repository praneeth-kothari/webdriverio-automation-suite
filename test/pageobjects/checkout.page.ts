import Page from './page.ts'

class CheckoutPage extends Page {
    get firstName() {
        return $('#first-name')
    }

    get lastName() {
        return $('#last-name')
    }

    get postalCode() {
        return $('#postal-code')
    }

    get continueButton() {
        return $('#continue')
    }

    get finishButton() {
        return $('#finish')
    }

    get subtotal() {
        return $('.summary_subtotal_label')
    }

    get confirmationHeader() {
        return $('.complete-header')
    }

    async fillInformation(first: string, last: string, zip: string) {
        await this.firstName.setValue(first)
        await this.lastName.setValue(last)
        await this.postalCode.setValue(zip)
        await this.continueButton.click()
        await this.subtotal.waitForDisplayed()
    }

    async finishOrder() {
        await this.finishButton.click()
        await this.confirmationHeader.waitForDisplayed()
        return this.confirmationHeader.getText()
    }
}

export default new CheckoutPage()
