/**
 * Base page - every page object extends this and owns its own selectors.
 * The WDIO globals ($, $$, browser) are available everywhere.
 */
export default class Page {
    open(path: string) {
        return browser.url(path)
    }

    currentUrl() {
        return browser.getUrl()
    }
}
