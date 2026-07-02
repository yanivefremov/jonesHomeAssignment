# Jones Automation Exercise

Playwright automation for the contact form on [test.netlify.app](https://test.netlify.app/), plus written answers to the billing UI questions (see `ANSWERS.md`).

## What this does

`tests/contact-form.spec.ts`:

1. Fills in **Name**, **Email**, **Phone**, **Company**, **Website**.
2. **Bonus:** changes **Number of Employees** from `1-10` to `51-500`, and asserts the change actually took effect.
3. Takes a full-page screenshot (`screenshots/before-submit.png`) **before** clicking submit.
4. Clicks **Request a call back**.
5. Detects arrival at the thank-you confirmation (via URL change and/or "thank you" text) and `console.log`s it.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test              # headless
npm run test:headed   # watch it run in a real browser window
npm run test:debug    # step through with the Playwright Inspector
npm run report        # open the last HTML report
```

## Design choices worth calling out

- **`getByRole` / `getByLabel` over CSS/ID selectors.** These mirror how a real user (and a screen reader) identifies fields, so the test keeps working even if the site's internal markup changes, and it fails loudly and clearly if a label's *visible text* changes — which is the thing that actually matters. Note: this page's `<label>` elements aren't linked to their inputs via `for`/`id`, so `getByLabel` can't resolve the text inputs — `getByRole('textbox', { name: '...' })` is used instead, matching the accessible name the browser computes (which includes the `*` on required fields). Verified against the live site with `npx playwright codegen`.
- **No hard-coded `waitForTimeout`.** Playwright's built-in auto-waiting plus explicit `waitFor`/`waitForURL` calls are used instead, so the test isn't flaky and isn't artificially slow.
- **Trace + video on failure** are enabled in `playwright.config.ts` (`trace: 'on-first-retry'`, `video: 'retain-on-failure'`). This is a one-line config change that turns any CI failure into a fully replayable, debuggable artifact — normally the biggest time sink on a real automation team.
- **Thank-you detection has a fallback strategy.** Because this is a third-party public demo page I don't control, I didn't want to hard-bet on one exact implementation (redirect vs. inline message vs. Netlify's own generic success page). The test races a URL-change check against a "thank you" text check and logs whichever fires — with a clear, specific error if neither does. In a real codebase, I'd instead get the actual contract from the team that owns the page and assert on one precise, documented signal.
- **TypeScript + `@playwright/test`** instead of a bare script, so the deliverable includes real assertions (`expect`), not just a sequence of actions.

## Verification

This has been run end-to-end against the live site and passes:

```
✓  1 [chromium] › tests/contact-form.spec.ts:50:7 › fills the form, changes employee count, and submits (1.4s)
Reached the thank you page. URL: https://test.netlify.app/thank-you.html?name=Jane+Doe&email=...
1 passed (2.4s)
```

Text-input selectors were confirmed via `npx playwright codegen`, and the thank-you detection asserts on the actual confirmed redirect target (`/thank-you.html`) rather than guessing.
