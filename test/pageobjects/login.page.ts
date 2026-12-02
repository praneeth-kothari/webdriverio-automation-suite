import Page from './page.ts'

class LoginPage extends Page {
    get username() {
        return $('#user-name')
    }

    get password() {
        return $('#password')
    }

    get loginButton() {
        return $('#login-button')
    }

    get errorMessage() {
        return $('//h3[@data-test="error"]')
    }

    open() {
        return super.open('/')
    }

    /** Types credentials and submits. Does NOT navigate - the caller decides
     * which page to expect next (success -> InventoryPage, failure -> stays). */
    async loginAs(username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.loginButton.click()
    }
}

export default new LoginPage()
