# WebdriverIO Mobile & UI Suite

TypeScript **WebdriverIO 10** suite with three execution layers:

| Layer | Technology | Where it runs |
|---|---|---|
| Desktop UI | Chrome / Firefox / Edge parallel capability instances | any machine (verified) |
| Mobile web | Chrome `mobileEmulation` (Pixel 7 metrics, 412x915) | any machine (verified) |
| Native mobile | Appium 4 - UiAutomator2 (Android) / XCUITest (iOS) | device/emulator present, else graceful skip |

Target: [Swag Labs](https://www.saucedemo.com) - the same app as the Selenium
framework, so page objects and expectations stay comparable across stacks.

## Quick start

```bash
npm install
npm test                 # desktop (3 browsers) + mobile-web, chained
npm run test:headed      # watch the browsers
npm run test:desktop     # desktop capabilities only
npm run test:mobileweb   # only the phone-viewport capability
npm run test:android     # native Android (gated: adb device + appium required)
npm run test:ios         # native iOS (gated: macOS + booted simulator + appium)
npm run report:allure    # generate the Allure report from allure-results/
```

`npm test` chains the two configs: `wdio.conf.ts` (desktop: chrome/firefox/edge
x login matrix, catalog, checkout e2e) then `wdio.mobileweb.conf.ts`
(Pixel 7 emulation x burger menu + compact journey).

## Mobile strategy (three layers)

1. **Mobile web emulation** - Chrome `mobileEmulation` with explicit Pixel 7
   device metrics (412x915, DPR 2.625) + a mobile user agent. Runs on every
   machine and in CI: proves the app works on a phone viewport (burger menu
   navigation, compact purchase journey). The emulated viewport is asserted
   via `window.innerWidth` (`getWindowSize` returns the physical window rect,
   not the emulated one).
2. **Native Android** - Appium `UiAutomator2` against the built-in Settings
   app (no app build needed). Gated by `scripts/check-mobile.js`: skips with
   a printed reason unless a device is online (`adb devices`) and appium is
   installed.
3. **Native iOS** - Appium `XCUITest` against Preferences in a booted
   simulator. Gated by `scripts/check-ios.js` (macOS only).

## Environment controls

| Variable | Default | Meaning |
|---|---|---|
| `HEADLESS` | `true` | `false` shows the browsers |
| `BROWSERS` | `chrome,firefox,edge` | desktop capability filter |
| `BASE_URL` | saucedemo | application under test |
| `ANDROID_DEVICE` | `emulator-5554` | adb device id for the Android suite |
| `APP_PACKAGE` / `APP_ACTIVITY` | Settings app | native app under test |
| `IOS_DEVICE` / `APP_BUNDLE` | iPhone 15 / Preferences | iOS suite targets |

## Appium setup (only needed for native runs)

```bash
npm i -D appium
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS (macOS + Xcode)
adb devices                              # verify a device/emulator is online
```

Note (npm 11+): postinstall scripts are blocked by default - approve them once
with `npm install-scripts approve appium esbuild geckodriver edgedriver` and
run `npm rebuild appium esbuild geckodriver edgedriver` so the binaries land.

## Structure

```
wdio.conf.ts            desktop capabilities (chrome/firefox/edge)
wdio.mobileweb.conf.ts  mobile-web emulation capability (Pixel 7)
wdio.android.conf.ts    Appium UiAutomator2 (device-gated)
wdio.ios.conf.ts        Appium XCUITest (macOS-gated)
test/specs/ui/          login matrix, catalog, checkout e2e
test/specs/mobile/      phone-viewport specs + native settings smoke
test/pageobjects/       page objects (login, inventory, cart, checkout)
test/helpers/           device/platform detection
test/testdata/          users.json login matrix (same as the Selenium suite)
scripts/                mobile/iOS availability gates
```

## WDIO 10 specifics this suite handles (learned the hard way)

- **Per-capability spec assignment is multiRemote-only**: `wdio:specs` /
  `wdio:exclude` inside a capability array are ignored by the runner. The
  desktop and mobile-web capabilities therefore live in separate configs,
  chained by `npm test`.
- **Strict selector mode is ON by default**: `$` throws
  `StrictSelectorError` when a selector matches multiple elements. Page
  objects wait on unique containers (`.inventory_list`, `.cart_list`)
  instead of repeated item selectors.
- **The element-array `map` is async**: `await $$sel` yields a bound array
  whose `map` returns a Promise - `Promise.all(elements.map(...))` throws
  "object is not iterable". Await the map result instead.
- **Relative imports need explicit `.ts` extensions** under the tsx loader
  used by the WDIO worker.

## Reporting & failure artifacts

- `spec` reporter in the console + **Allure** results in `allure-results/`
- Every failure saves a PNG under `screenshots/` and attaches it to Allure
  (see the `afterTest` hook in `wdio.conf.ts`)
- `npm run report:allure` builds the static report

## CI

`.github/workflows/ci.yml`:

- **ui-tests** job - chrome/firefox matrix on ubuntu-latest with npm cache;
  each browser run includes the mobile-web capability (`BROWSERS: chrome,mobile`)
- **android-emulator** job - boots a real Android emulator on the free hosted
  runner (KVM), installs UiAutomator2 and runs the native smoke suite in CI
- **android-native** job - a REAL device or long-lived emulator on a
  self-hosted runner, gated behind the `RUN_ANDROID` repository variable
- **ios-simulator** job - XCUITest on macos-14, gated behind `RUN_IOS`
  for self-hosted device runners; skips gracefully elsewhere
- Allure results and failure screenshots uploaded as artifacts on every run

## Verified results (local, headless)

| Run | Result |
|---|---|
| Desktop: chrome + firefox + edge x login(7) / inventory(4) / checkout(1) | 9/9 spec files passed |
| Mobile web: viewport + burger menu + compact journey | 1/1 spec file passed (3 tests) |
| Android gate without a device | graceful skip with reason |

Failed runs save PNGs to `screenshots/` for debugging.
