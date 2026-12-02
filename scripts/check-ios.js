#!/usr/bin/env node
import { execSync } from "node:child_process"

if (process.platform !== "darwin") {
    console.log("[skip] iOS suite requires macOS (Xcode + XCUITest)")
    process.exit(1)
}

function run(cmd, timeout = 10000) {
    try {
        return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"], timeout }).toString()
    } catch {
        return null
    }
}

const reasons = []
if (!run("xcrun simctl list devices booted")?.includes("Booted")) {
    reasons.push("no booted iOS simulator (xcrun simctl boot 'iPhone 15')")
}
if (!run("npx --no-install appium --version", 20000)) {
    reasons.push("appium not installed")
}

if (reasons.length) {
    console.log("[skip] iOS suite: " + reasons.join("; "))
    process.exit(1)
}
console.log("[ok] iOS simulator booted + appium available")
