import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const testData = {
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  phone: '+1 555 123 4567',
  company: 'Example Corp',
  website: 'https://example.com',
};

test.describe('test.netlify.app contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Sanity check we're actually on the expected page before doing anything.
    await expect(page.getByRole('heading', { name: /infuse your business with synergy/i })).toBeVisible();
  });

  test('fills the form, changes employee count, and submits', async ({ page }) => {
    await test.step('Fill required + optional fields', async () => {
      // Note: this page's labels aren't linked to their inputs via a `for`/`id`
      // attribute, so getByLabel() can't resolve them. The accessible name
      // Playwright computes instead includes the trailing "*" on required
      // fields (confirmed via `npx playwright codegen`), so we match on that.
      await page.getByRole('textbox', { name: 'Name *' }).fill(testData.name);
      await page.getByRole('textbox', { name: 'Email *' }).fill(testData.email);
      await page.getByRole('textbox', { name: 'Phone *' }).fill(testData.phone);
      await page.getByRole('textbox', { name: 'Company' }).fill(testData.company);
      await page.getByRole('textbox', { name: 'Website' }).fill(testData.website);
    });

    await test.step('Bonus: change Number of Employees to 51-500', async () => {
      const employeesSelect = page.getByLabel('Number of Employees');
      await employeesSelect.selectOption({ label: '51-500' });

      // Assert on the visible selected label rather than the raw <option>
      // value attribute, since that's what a real user actually sees.
      const selectedLabel = await employeesSelect.locator('option:checked').innerText();
      expect(selectedLabel.trim()).toBe('51-500');
    });

    await test.step('Screenshot BEFORE clicking submit', async () => {
      const screenshotDir = path.join(__dirname, '..', 'screenshots');
      fs.mkdirSync(screenshotDir, { recursive: true });
      const screenshotPath = path.join(screenshotDir, 'before-submit.png');
      await page.screenshot({ path: screenshotPath, fullPage: true });
      // Also attach it to the HTML report so it's visible without digging
      // through the filesystem.
      await test.info().attach('before-submit', {
        path: screenshotPath,
        contentType: 'image/png',
      });
    });

    await test.step('Submit and confirm the thank-you page', async () => {
      await page.getByRole('button', { name: /request a call back/i }).click();

      // Confirmed via live run: successful submission redirects to
      // /thank-you.html with the submitted fields echoed back as query
      // params. toHaveURL already waits/retries up to the configured
      // expect timeout, so no separate waitForURL call is needed.
      await expect(page).toHaveURL(/\/thank-you\.html/);
      console.log(`Reached the thank you page. URL: ${page.url()}`);
    });
  });
});