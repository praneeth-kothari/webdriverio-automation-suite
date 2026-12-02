#!/usr/bin/env node
/** Gates the Android suite: exits 0 only when a device is online AND appium
 * is available. Otherwise prints the reason and exits 1 (npm script then
 * skips the suite gracefully). */
import { execSync } from "node:child_process"

function run(cmd, timeout = 10000) {
    try {
        return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"], timeout }).toString()
    } catch {
        return null
    }
}

const reasons = []

const adbOut = run("adb devices")
const online = !!adbOut && adbOut.split(/\r?\n/).slice(1)
    .some((line) => line.trim().split(/\s+/).pop() === "device")
if (!online) {
    reasons.push("no Android device/emulator online (adb devices)")
}

if (!run("npx --no-install appium --version", 20000)) {
    reasons.push("appium not installed (npm i -D appium && npx appium driver install uiautomator2)")
}

if (reasons.length) {
    console.log("[skip] Android suite: " + reasons.join("; "))
    process.exit(1)
}
console.log("[ok] Android device online + appium available")
