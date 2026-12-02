import { readFileSync } from 'node:fs'
import LoginPage from '../../pageobjects/login.page.ts'
import InventoryPage from '../../pageobjects/inventory.page.ts'

const users: Record<string, { username: string; password: string; description: string }> =
    JSON.parse(readFileSync('test/testdata/users.json', 'utf-8'))

describe('Swag Labs - login', () => {
    it('valid login lands on the Products page', async () => {
        await LoginPage.open()
        await LoginPage.loginAs('standard_user', 'secret_sauce')
        await expect(InventoryPage.title).toHaveText('Products')
    })

    for (const [key, user] of Object.entries(users)) {
        it(`login matrix: ${key} - ${user.description}`, async () => {
            await LoginPage.open()
            await LoginPage.loginAs(user.username, user.password)

            if (key === 'standard' || key === 'problem' || key === 'performanceGlitch') {
                await expect(InventoryPage.title).toHaveText('Products')
            } else if (key === 'lockedOut') {
                await expect(LoginPage.errorMessage).toBeDisplayed()
                await expect(LoginPage.errorMessage).toHaveText(
                    expect.stringContaining('locked out'))
            } else {
                await expect(LoginPage.errorMessage).toBeDisplayed()
                await expect(LoginPage.errorMessage).toHaveText(
                    expect.stringContaining('do not match'))
            }
        })
    }

    it('empty submission surfaces a required-field error', async () => {
        await LoginPage.open()
        await LoginPage.loginAs('', '')
        await expect(LoginPage.errorMessage).toHaveText(
            expect.stringContaining('Username is required'))
    })
})
