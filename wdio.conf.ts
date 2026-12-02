import fs from "node:fs"
import path from "node:path"
import allureReporter from "@wdio/allure-reporter"

// Per-suite pass/fail counters (WDIO v10's afterSuite hook only receives the suite object)
let suitePassed = 0
let suiteFailed = 0

/**
 * Desktop UI + mobile-web (device emulation) capabilities.
 * Every capability runs the same Swag Labs flows; the mobile-web
 * capability additionally runs the responsive specs (test/specs/mobile).
 *
 * Environment controls:
 *   HEADLESS=false   show browsers (default: headless)
 *   BROWSERS=chrome,firefox,edge,mobile   capability filter (default: all)
 *   BASE_URL=https://www.saucedemo.com
 */
const HEADLESS = process.env.HEADLESS !== "false"
const BASE_URL = process.env.BASE_URL || "https://www.saucedemo.com"
const BROWSERS = (process.env.BROWSERS || "chrome,firefox,edge,mobile")
    .split(",").map((b) => b.trim().toLowerCase())

const BASE_ARGS = ["--disable-dev-shm-usage", "--no-sandbox",
    "--window-size=1440,900", "--remote-allow-origins=*"]
if (HEADLESS) BASE_ARGS.push("--headless=new")

type Cap = WebdriverIO.Capabilities

const chromeDesktop: Cap = {
    browserName: "chrome",
    "goog:chromeOptions": { args: [...BASE_ARGS] },
}

const firefoxDesktop: Cap = {
    browserName: "firefox",
    "moz:firefoxOptions": { args: HEADLESS ? ["-headless"] : [] },
}

const edgeDesktop: Cap = {
    browserName: "edge",
    "ms:edgeOptions": { args: [...BASE_ARGS] },
}

const allCaps: Record<string, Cap> = {
    chrome: chromeDesktop,
    firefox: firefoxDesktop,
    edge: edgeDesktop,
}
const capabilities = BROWSERS.flatMap((b) => (allCaps[b] ? [allCaps[b]] : []))

export const config: WebdriverIO.Config = {
    runner: "local",
    specs: ["./test/specs/ui/**/*.spec.ts"],
    maxInstances: 4,
    capabilities,

    logLevel: "info",
    baseUrl: BASE_URL,
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    framework: "mocha",
    mochaOpts: { ui: "bdd", timeout: 60000 },

    reporters: ["spec", ["allure", { outputDir: "allure-results" }]],

    onPrepare() {
        console.log(`[wdio] capabilities: ${BROWSERS.join(", ")} | headless: ${HEADLESS} | baseUrl: ${BASE_URL}`)
    },

    afterTest: async function (_test, _context, result) {
        if (result.passed) suitePassed++
        else suiteFailed++
        if (!result.passed && result.error) {
            const png = await browser.takeScreenshot()
            fs.mkdirSync("screenshots", { recursive: true })
            const name = _test.title ? _test.title.replace(/[^\w]+/g, "_") : "screenshot"
            const file = path.join("screenshots", `${name}-${Date.now()}.png`)
            fs.writeFileSync(file, Buffer.from(png, "base64"))
            allureReporter.addAttachment("failure-screenshot", Buffer.from(png, "base64"), "image/png")
        }
    },

    beforeSuite() {
        suitePassed = 0
        suiteFailed = 0
    },

    afterSuite(suite) {
        console.log(`[wdio] suite "${suite.title}" finished - passed: ${suitePassed}, failed: ${suiteFailed}`)
    },
}
