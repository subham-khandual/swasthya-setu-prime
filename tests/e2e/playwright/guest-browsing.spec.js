const { test, expect } = require('@playwright/test');

const EXPECTED_DASHBOARD_CARDS = [
  'Blood Donation',
  'Accident Alert',
  'Doctors',
  'Blood Test',
  'Medicine Store',
  'Medical Spa',
  'Physiotherapy',
  'AyurSetu Medicines',
  'EHR Health Data',
  'Ambulance',
  'Hospitals',
  'Nutrition',
  'Medical History',
  'Profile',
  'Welcome',
];

const AYURSETU_CATEGORIES = [
  'All',
  'Immunity',
  'Digestion',
  'Stress & Sleep',
  'Diabetes',
  'Joint Pain',
  'Liver & Detox',
  'Hair Care',
];

function attachErrorCollector(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message || String(err));
  });

  page.on('response', (res) => {
    const url = res.url();
    const status = res.status();
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      if (status === 401 || status === 403 || status >= 500) {
        httpErrors.push(`${status} ${url}`);
      }
    }
  });

  return { consoleErrors, pageErrors, httpErrors };
}

test.describe('Guest browsing & unauthenticated gating', () => {
  test('1. Landing page (/) loads cleanly without console 401/403/500 errors', async ({ page }) => {
    const { consoleErrors, pageErrors, httpErrors } = attachErrorCollector(page);

    await page.goto('/');
    await expect(page.locator('h1').first()).toBeVisible();
    for (const label of ['Doctor Consultation', 'Physiotherapy', 'Medical Spa & Wellness']) {
      const locator = page.locator('h3', { hasText: label }).first();
      await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(locator).toBeVisible();
    }

    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(400);

    const forbiddenConsoleErrors = consoleErrors.filter((text) =>
      /\b(401|403|500)\b/.test(text)
    );
    expect(forbiddenConsoleErrors, `Console errors with 401/403/500: ${forbiddenConsoleErrors.join('; ')}`).toEqual([]);
    expect(httpErrors, `Local HTTP 401/403/500 responses: ${httpErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors: ${pageErrors.join('; ')}`).toEqual([]);
  });

  test('2. Dashboard (/dashboard) shows all expected cards and Online Medicine Store is absent', async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('heading', { name: 'Explore services' })).toBeVisible();

    for (const title of EXPECTED_DASHBOARD_CARDS) {
      await expect(
        page.getByRole('heading', { name: title, level: 3, exact: true })
      ).toBeVisible();
    }

    await expect(page.getByText('Online Medicine Store')).toHaveCount(0);
  });

  test('3. Browsing /ayursetu-medicines (42 medicines, 7 category filters, search) and Order redirects guest to /login-as-user', async ({ page }) => {
    await page.goto('/ayursetu-medicines');

    await expect(
      page.getByRole('heading', { name: 'AyurSetu Ayurvedic Medicines', level: 1 })
    ).toBeVisible();

    const cards = page.locator('.ayur-med-card');
    await expect(cards).toHaveCount(42);

    const pills = page.locator('.ayur-filter-pill');
    await expect(pills).toHaveCount(AYURSETU_CATEGORIES.length);
    for (const category of AYURSETU_CATEGORIES) {
      await expect(page.locator('.ayur-filter-pill', { hasText: category })).toBeVisible();
    }

    // Verify category filtering (each of the 7 categories has 6 medicines)
    await page.locator('.ayur-filter-pill', { hasText: 'Immunity' }).click();
    await expect(cards).toHaveCount(6);

    await page.locator('.ayur-filter-pill', { hasText: 'Hair Care' }).click();
    await expect(cards).toHaveCount(6);

    await page.locator('.ayur-filter-pill', { hasText: 'All' }).click();
    await expect(cards).toHaveCount(42);

    // Verify search filtering
    const searchInput = page.locator('input[type="search"]');
    await searchInput.fill('Triphala Churna');
    await expect(cards).toHaveCount(1);
    await expect(cards.first().getByRole('heading', { name: 'Triphala Churna' })).toBeVisible();

    await searchInput.fill('');
    await expect(cards).toHaveCount(42);

    // Clicking Order as unauthenticated user redirects to /login-as-user
    await cards.first().locator('.ayur-btn-order').click();
    await expect(page).toHaveURL(/\/login-as-user/);
  });

  test('4a. Browsing /medicine-stores shows pharmacy list and search filtering', async ({ page }) => {
    await page.goto('/medicine-stores');

    await expect(page.getByRole('heading', { name: 'All Medicine Stores', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nearby Pharmacies' })).toBeVisible();

    const searchInput = page.getByPlaceholder('Search by store name or address...');
    await expect(searchInput).toBeVisible();

    const storeHeadings = page.locator('h3');
    const initialCount = await storeHeadings.count();
    expect(initialCount).toBeGreaterThan(0);

    const firstStoreName = (await storeHeadings.first().textContent()).trim();
    await searchInput.fill(firstStoreName);
    await expect(storeHeadings.first()).toContainText(firstStoreName);

    await searchInput.fill('nonexistent-pharmacy-xyz-999');
    await expect(storeHeadings).toHaveCount(0);
  });

  test('4b. Browsing /medical-spa and clicking Consult & Schedule redirects guest to /login-as-user', async ({ page }) => {
    await page.goto('/medical-spa');

    await expect(page.locator('h1').first()).toBeVisible();
    const scheduleBtn = page.locator('.clay-therapy-schedule-btn').first();
    await expect(scheduleBtn).toBeVisible();
    await scheduleBtn.click();

    await expect(page).toHaveURL(/\/login-as-user/);
  });

  test('4c. Browsing /physiotherapy and clicking Consult & Schedule redirects guest to /login-as-user', async ({ page }) => {
    await page.goto('/physiotherapy');

    await expect(page.locator('h1').first()).toBeVisible();
    const scheduleBtn = page.locator('.clay-therapy-schedule-btn').first();
    await expect(scheduleBtn).toBeVisible();
    await scheduleBtn.click();

    await expect(page).toHaveURL(/\/login-as-user/);
  });

  test('5. /accident-alert loads for guests without 403 console error', async ({ page }) => {
    const { consoleErrors, pageErrors, httpErrors } = attachErrorCollector(page);

    await page.goto('/accident-alert');
    await expect(page.getByRole('heading', { name: 'ACCIDENT ALERT' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Report New Accident' })).toBeVisible();

    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(400);

    const forbidden403Console = consoleErrors.filter((text) => /\b403\b/.test(text));
    const forbidden403Http = httpErrors.filter((entry) => entry.startsWith('403 '));

    expect(forbidden403Console, `Console 403 errors: ${forbidden403Console.join('; ')}`).toEqual([]);
    expect(forbidden403Http, `HTTP 403 responses: ${forbidden403Http.join('; ')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors: ${pageErrors.join('; ')}`).toEqual([]);
  });
});
