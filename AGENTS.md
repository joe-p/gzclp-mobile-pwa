# AGENTS.md

Notes for coding agents working on this repo, especially how the UI was smoke-tested
headlessly with Playwright screenshots on a Linux VM.

## Project shape

- Expo SDK 58 / React Native 0.88 app, Expo Router routes in `src/app/`.
- Native IO lives in `src/platform/*.ts`.
- Browser-preview fallbacks live in `src/platform/*.web.ts`.
- Pure domain logic and reducer tests use Vitest.
- Do not treat the web preview as a shipped web target. It is a development harness.

## Verification commands

Run these before declaring a UI or logic change done:

```bash
npm test
npm run typecheck
npm run lint
npx expo-doctor
```

For bundle-level checks:

```bash
# Android JS bundle (aarch64 hosts need --no-bytecode; see note below)
npx expo export --platform android --no-bytecode --output-dir /tmp/gzclp-export

# Web preview bundle
npx expo export --platform web --no-bytecode --output-dir /tmp/gzclp-web
```

`--no-bytecode` is needed for native export on this VM because the bundled Hermes
compiler is x86_64 while the host is aarch64. It is not needed by EAS or Expo Go.

## Headless screenshot testing

The web build renders the same React Native components through React Native Web,
so it is useful for layout and interaction smoke tests. It uses localStorage,
no-op haptics/notifications, and browser file pickers instead of the native
adapters.

### 1. Export and serve

The web export is a single-page app. A plain static server returns 404 when
reloading a client route such as `/onboarding`, so use an SPA fallback.

We used a tiny Node server (do not commit it; keep it in `/tmp`):

```js
// /tmp/spa_server.mjs
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = '/tmp/gzclp-web'
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

http
  .createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]))
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(ROOT, 'index.html')
    }
    res.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream')
    fs.createReadStream(file).pipe(res)
  })
  .listen(4175, '127.0.0.1')
```

Then:

```bash
npx expo export --platform web --no-bytecode --output-dir /tmp/gzclp-web
node /tmp/spa_server.mjs &
```

`npx serve -s /tmp/gzclp-web -l 4175` is an equivalent shortcut if `serve` is
available.

### 2. Playwright setup

We kept Playwright out of the app dependencies. Install `playwright-core` in a
throwaway directory and point it at the already-cached Chromium:

```bash
mkdir -p /tmp/pw
cd /tmp/pw
npm init -y
npm install playwright-core
```

Find the browser executable:

```bash
find ~/.cache/ms-playwright -name chrome-headless-shell -o -name chrome
```

On this aarch64 Ubuntu 24.04 VM the cached headless shell was missing three
shared libraries. We installed them into `/tmp` without root:

```bash
mkdir -p /tmp/libs
cd /tmp/libs
apt-get download libatk1.0-0t64 libxdamage1 libatspi2.0-0t64 libatk-bridge2.0-0t64
for f in *.deb; do dpkg-deb -x "$f" root; done
```

Then run with:

```bash
LD_LIBRARY_PATH=/tmp/libs/root/usr/lib/aarch64-linux-gnu node smoke.mjs
```

On a normal machine, `npx playwright install --with-deps chromium` is the simpler
route.

### 3. Minimal screenshot script

```js
// /tmp/pw/smoke.mjs
import { chromium } from 'playwright-core'

const executablePath =
  process.env.HOME +
  '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux-arm64/chrome-headless-shell'

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] })
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})

const messages = []
page.on('console', (msg) => {
  if (msg.type() !== 'log') messages.push(`${msg.type()}: ${msg.text()}`)
})
page.on('pageerror', (err) => messages.push(`pageerror: ${err.message}`))
page.on('dialog', async (dialog) => {
  // The web preview uses window.confirm/window.alert.
  await dialog.accept()
})

await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(600)

// Reset lands on onboarding.
await page.getByText('Start training', { exact: true }).click()
await page.waitForTimeout(500)
await page.screenshot({ path: '/tmp/start-screen.png', fullPage: true })

// Start the first workout.
await page.getByText('Start A1 workout', { exact: true }).click()
await page.waitForTimeout(500)
await page.screenshot({ path: '/tmp/session.png', fullPage: true })

// Warmup check-offs. Accessibility labels become aria-labels in RN Web.
for (const n of [1, 2, 3, 4]) {
  await page.getByLabel(`Mark warmup ${n} complete`).click()
  await page.waitForTimeout(150)
}
await page.waitForTimeout(400)
await page.screenshot({ path: '/tmp/rest.png' }) // viewport: modals/fixed UI

// Rest must clear before the next set unlocks.
await page.getByLabel('Skip rest').click()
await page.waitForTimeout(400)
await page.getByText('Log', { exact: true }).first().click()
await page.waitForTimeout(500)

console.log(messages.join('\n'))
await browser.close()
```

### 4. Useful patterns

- **Reset state:** `localStorage.clear()` then `page.reload()`. The app starts on
  `/onboarding` because `setupComplete` is false.
- **Appearance:** the app follows the OS by default and adapts to light/dark, so screenshot both.
  `await page.emulateMedia({ colorScheme: 'dark' })` re-renders immediately; Settings →
  Appearance can override the OS with System / Light / Dark.
- **Selectors:** RN Web maps `accessibilityLabel` to `aria-label`, so
  `getByLabel(...)` is usually more robust than layout selectors. Buttons and
  text are also queryable with `getByText(..., { exact: true })`.
- **Dialogs:** register `page.on('dialog', ...)` before clicking Skip, Reset, or
  any early-finish action. The web fallbacks use `window.confirm`.
- **Screenshots:** use `{ fullPage: true }` for long scrolling screens. Use a
  normal viewport screenshot for modals/sheets; `position: fixed` content plus
  `fullPage` produces misleading crops.
- **Rendering waits:** RN Web needs a short settle after navigation or a modal
  open. `waitForTimeout(300–600)` was enough; `networkidle` alone is not.
- **Noise:** collect `console` errors and `pageerror` events. A clean run should
  print nothing. A web-only wake-lock error was avoided by not using the
  keep-awake hook on web.

### 5. Flows exercised

The screenshot harness covered:

- onboarding → Start training
- start A1 and B1 out of order via Change day
- mark all warmups, rest timer, confirmed early skip
- log a set, observe the locked next set and rest timer
- finish a full workout, summary sheet, history expansion
- Settings: lift weights, T3 creation and day assignment, rest ranges,
  haptics/rest-alert toggles, plate inventory, profile levels, URL form
- exercise edit sheet, option sheet, summary sheet, backdrop dismissal

### 6. What the web preview cannot verify

Always re-check these on a physical device:

- `expo-sqlite/kv-store` persistence across force-quit/relaunch
- native haptics and keep-awake
- local notifications while locked/backgrounded
- document picker, share sheet, and URL import on device
- keyboard behavior, safe areas, Android back button, and real font metrics

## Native device testing

From a headless VM:

```bash
npm run tunnel       # expo start --go --tunnel ngrok (Expo Go)
npm run start        # LAN Expo Go
npm run start:dev    # installed development build
```

Expo Go supports one SDK per release. This project is on SDK 58; if the store
build has moved on, install the matching client from https://expo.dev/go or use
an EAS development build.

## Repo hygiene

- Do not add Playwright, screenshot artifacts, or `/tmp` helper files to the app.
- Do not commit generated screenshots.
- Keep `src/platform/*.web.ts` in sync with the native adapters when exports
  change.
- Do not change the bundle identifiers or app config for screenshot testing.
