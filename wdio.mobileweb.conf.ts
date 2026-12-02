import type { Options } from "@wdio/types"

/**
 * Mobile WEB suite - Chrome device emulation (Pixel 7 metrics, 412x915)
 * with a mobile user agent. Runs on any machine and in CI: proves the app
 * works on a phone viewport (burger menu, compact purchase journey).
 */
const HEADLESS = process.env.HEADLESS !== "false"
const BASE_URL = process.env.BASE_URL || "https://www.saucedemo.com"

export const config: Options.Testrunner = {
    runner: "local",
    specs: ["./test/specs/mobile/mobile.web.spec.ts"],
    maxInstances: 1,
    capabilities: [{
        browserName: "chrome",
        "goog:chromeOptions": {
            args: ["--disable-dev-shm-usage", "--no-sandbox",
                ...(HEADLESS ? ["--headless=new"] : [])],
            mobileEmulation: {
                deviceMetrics: { width: 412, height: 915, pixelRatio: 2.625 },
                userAgent: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
                    + "(KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
            },
        },
    }],

    logLevel: "info",
    baseUrl: BASE_URL,
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    framework: "mocha",
    mochaOpts: { ui: "bdd", timeout: 60000 },
    reporters: ["spec", ["allure", { outputDir: "allure-results" }]],
}
