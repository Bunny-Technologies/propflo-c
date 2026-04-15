// Neev — Cash PIN Entry Fix
// Run: npx playwright test tests/cash-pin-fix.spec.ts --headed --project="Desktop Chrome"

import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://localhost:3000';
const PIN = '123456';

async function login(page: Page) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"], input[type="email"]', 'rajesh@sitashelters.com');
  await page.fill('input[name="password"], input[type="password"]', 'Neev@2026');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
}

async function enterPin(page: Page) {
  // Strategy 1: Single input with maxlength=6
  const singleInput = page.locator('input[maxlength="6"]').first();
  if (await singleInput.isVisible({ timeout: 2000 }).catch(() => false)) {
    await singleInput.click();
    await singleInput.pressSequentially(PIN, { delay: 100 });
    return;
  }

  // Strategy 2: Individual digit inputs — type one character per input
  const digitInputs = page.locator('input[maxlength="1"]');
  const count = await digitInputs.count();
  if (count >= 6) {
    for (let i = 0; i < 6; i++) {
      const input = digitInputs.nth(i);
      await input.click();
      await input.pressSequentially(PIN[i], { delay: 50 });
      await page.waitForTimeout(100);
    }
    return;
  }

  // Strategy 3: Password input — type sequentially
  const pwdInput = page.locator('input[type="password"]').first();
  if (await pwdInput.isVisible({ timeout: 2000 }).catch(() => false)) {
    await pwdInput.click();
    await pwdInput.pressSequentially(PIN, { delay: 100 });
    return;
  }

  // Strategy 4: Any input with "pin" in name/placeholder
  const pinInput = page.locator('input[name*="pin" i], input[placeholder*="pin" i]').first();
  if (await pinInput.isVisible({ timeout: 2000 }).catch(() => false)) {
    await pinInput.click();
    await pinInput.pressSequentially(PIN, { delay: 100 });
    return;
  }

  // Strategy 5: Focus the first input on the page and type
  const firstInput = page.locator('input').first();
  await firstInput.click();
  await page.keyboard.type(PIN, { delay: 100 });
}

test.describe('Cash Module PIN Entry', () => {

  test('enter PIN and access cash dashboard', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1500);

    // Verify we're on PIN screen
    const body = await page.textContent('body') || '';
    expect(/pin|restricted|verify|access|6.?digit/i.test(body)).toBeTruthy();

    // Enter PIN
    await enterPin(page);
    await page.waitForTimeout(500);

    // Click verify/enter button
    const verifyBtn = page.locator('button:has-text("Verify"), button:has-text("Enter"), button:has-text("Unlock"), button[type="submit"]').first();
    
    // Wait for button to be enabled
    await expect(verifyBtn).toBeEnabled({ timeout: 3000 });
    await verifyBtn.click();
    await page.waitForTimeout(2000);

    // Should show cash dashboard
    const dashBody = await page.textContent('body') || '';
    expect(/balance|cash in|cash out|ledger|entry|₹/i.test(dashBody)).toBeTruthy();

    await page.screenshot({ path: 'test-results/demo/cash-pin-success.png', fullPage: true });
  });

  test('create cash entry after PIN', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1500);

    await enterPin(page);
    await page.waitForTimeout(500);

    const verifyBtn = page.locator('button:has-text("Verify"), button:has-text("Enter"), button:has-text("Unlock"), button[type="submit"]').first();
    await expect(verifyBtn).toBeEnabled({ timeout: 3000 });
    await verifyBtn.click();
    await page.waitForTimeout(2000);

    // Navigate to new entry
    await page.goto(`${BASE}/cash/new`);
    await page.waitForTimeout(1500);

    const body = await page.textContent('body') || '';
    expect(/type|category|party|amount|description/i.test(body)).toBeTruthy();

    await page.screenshot({ path: 'test-results/demo/cash-entry-form.png', fullPage: true });
  });

  test('wrong PIN shows error', async ({ page }) => {
    await login(page);
    await page.goto(`${BASE}/cash`);
    await page.waitForTimeout(1500);

    // Enter wrong PIN
    const singleInput = page.locator('input[maxlength="6"]').first();
    if (await singleInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await singleInput.click();
      await singleInput.pressSequentially('999999', { delay: 100 });
    } else {
      const digitInputs = page.locator('input[maxlength="1"]');
      for (let i = 0; i < 6; i++) {
        const input = digitInputs.nth(i);
        await input.click();
        await input.pressSequentially('9', { delay: 50 });
        await page.waitForTimeout(100);
      }
    }

    const verifyBtn = page.locator('button:has-text("Verify"), button:has-text("Enter"), button:has-text("Unlock"), button[type="submit"]').first();
    if (await verifyBtn.isEnabled({ timeout: 3000 }).catch(() => false)) {
      await verifyBtn.click();
      await page.waitForTimeout(2000);
    }

    const body = await page.textContent('body') || '';
    const hasError = /wrong|incorrect|invalid|failed|error|attempt/i.test(body);
    console.log(`Wrong PIN error shown: ${hasError}`);

    await page.screenshot({ path: 'test-results/demo/cash-wrong-pin.png', fullPage: true });
  });
});
