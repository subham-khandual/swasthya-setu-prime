const { test, expect } = require('@playwright/test');

const PROTECTED_ROUTES = [
  '/profile',
  '/EHRHealthData',
  '/cart',
  '/checkout',
  '/order-history',
  '/admin-dashboard',
];

test.describe('Protected routes & guest gating', () => {
  for (const route of PROTECTED_ROUTES) {
    test(`redirects unauthenticated user from ${route} to /login-as-user`, async ({ page }) => {
      await page.goto(route);
      await page.waitForURL('**/login-as-user');
      expect(new URL(page.url()).pathname).toBe('/login-as-user');
      await expect(page.getByRole('heading', { name: 'User Login' })).toBeVisible();
    });
  }
});

test.describe('Auth forms', () => {
  test('/login-as-user renders login form cleanly', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/login-as-user');

    await expect(page.getByRole('heading', { name: 'User Login' })).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Forgot Password?' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Create Account' })).toHaveAttribute('href', '/register-as-user');
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();

    const roleTabs = page.getByRole('navigation', { name: 'Login role switcher' });
    await expect(roleTabs.getByRole('link', { name: 'User' })).toBeVisible();
    await expect(roleTabs.getByRole('link', { name: 'Doctor' })).toBeVisible();
    await expect(roleTabs.getByRole('link', { name: 'Admin' })).toBeVisible();

    // Verify password visibility toggle works
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');

    expect(consoleErrors.filter((e) => /\b(401|403|500)\b/.test(e))).toEqual([]);
  });

  test('/register-as-user renders registration form cleanly', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/register-as-user');

    await expect(page.getByRole('heading', { name: 'Register as user' })).toBeVisible();
    await expect(page.locator('#name')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#userType')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Register' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login here' })).toHaveAttribute('href', '/login-as-user');

    expect(consoleErrors.filter((e) => /\b(401|403|500)\b/.test(e))).toEqual([]);
  });
});

test.describe('Floating Sayraa widget', () => {
  test('opens with fresh greeting, answers "spa kya hai" without raw (/medical-spa) path, and resets on close & reopen', async ({ page }) => {
    await page.goto('/');

    const launcher = page.getByRole('button', { name: 'Open Sayraa AI Assistant' });
    await expect(launcher).toBeVisible();
    await launcher.click();

    const popup = page.getByRole('complementary', { name: 'Sayraa AI Assistant' });
    await expect(popup).toBeVisible();

    const messages = popup.locator('.sayraa-popup-messages');
    await expect(messages).toContainText('Main hoon Sayraa, apki cute health assistant');

    await popup.getByLabel('Apna message likho').fill('spa kya hai');
    await popup.getByRole('button', { name: 'Send message' }).click();

    await expect(messages).toContainText('Medical Spa');
    const chatText = await messages.innerText();
    expect(chatText).not.toContain('(/medical-spa)');
    expect(chatText).not.toContain('/medical-spa');

    // Close and reopen to verify state resets back to fresh greeting
    await popup.getByRole('button', { name: 'Close Sayraa chat' }).click();
    await expect(popup).toBeHidden();

    await launcher.click();
    await expect(popup).toBeVisible();
    await expect(messages).toContainText('Main hoon Sayraa, apki cute health assistant');
    const resetText = await messages.innerText();
    expect(resetText).not.toContain('spa kya hai');
    expect(resetText).not.toContain('Medical Spa');
  });
});

test.describe('Guest Blood Donate & Receive route', () => {
  test('/blood-donate-receive loads for guests without 401 console or network errors', async ({ page }) => {
    const consoleErrors = [];
    const unauthorizedResponses = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('response', (res) => {
      if (res.status() === 401) {
        unauthorizedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/blood-donate-receive');
    await page.waitForLoadState('networkidle');

    expect(new URL(page.url()).pathname).toBe('/blood-donate-receive');
    await expect(page.locator('body')).not.toBeEmpty();

    const console401Errors = consoleErrors.filter((e) => /\b401\b|Unauthorized/i.test(e));
    expect(console401Errors).toEqual([]);
    expect(unauthorizedResponses).toEqual([]);
  });
});
