import { execSync } from "node:child_process"

/** True when adb sees at least one Android device/emulator in `device` state. */
export function androidDeviceOnline(): boolean {
    try {
        const out = execSync("adb devices", {
            stdio: ["ignore", "pipe", "ignore"], timeout: 5000,
        }).toString()
        return out.split(/\r?\n/).slice(1)
            .some((line) => line.trim().split(/\s+/).pop() === "device")
    } catch {
        return false // adb not installed / not on PATH
    }
}

/** True when a booted iOS simulator exists (macOS only). */
export function bootedIosSimulator(): boolean {
    if (process.platform !== "darwin") {
        return false
    }
    try {
        return execSync("xcrun simctl list devices booted", {
            stdio: ["ignore", "pipe", "ignore"], timeout: 5000,
        }).toString().includes("Booted")
    } catch {
        return false
    }
}
