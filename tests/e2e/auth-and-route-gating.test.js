const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const frontendSrc = path.resolve(__dirname, '../../frontend/src');

test('P2: private/transactional routes use ProtectedRoute (<P>) and browseable routes use GuestReadOnlyRoute (<G>)', () => {
  const routesSource = fs.readFileSync(path.join(frontendSrc, 'components/routes.js'), 'utf8');
  const protectedPaths = [
    '/cart',
    '/checkout',
    '/order-confirmation/:id',
    '/order-history',
    '/billing',
    '/EHRHealthData',
    '/profile',
    '/admin-dashboard',
  ];

  for (const routePath of protectedPaths) {
    const escaped = routePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`<Route\\s+path=['"]${escaped}['"][^>]*element=\\{<P>`, 'm');
    assert.match(routesSource, regex, `Route ${routePath} must be wrapped with <P> (ProtectedRoute)`);
  }

  const guestViewablePaths = [
    '/Landingpage',
    '/dashboard',
    '/home',
    '/medicines',
    '/ayursetu-medicines',
    '/doctors',
    '/blood-donate-receive',
    '/blood-test',
    '/medicine-stores',
    '/medicine-all',
    '/ambulance',
    '/hospitals',
  ];

  for (const routePath of guestViewablePaths) {
    const escaped = routePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`<Route\\s+path=['"]${escaped}['"][^>]*element=\\{<G>`, 'm');
    assert.match(routesSource, regex, `Route ${routePath} must be wrapped with <G> (GuestReadOnlyRoute)`);
  }

  const guestGateSource = fs.readFileSync(path.join(frontendSrc, 'components/GuestReadOnlyRoute.js'), 'utf8');
  assert.match(guestGateSource, /onSubmitCapture/);
  assert.match(guestGateSource, /onClickCapture/);
  assert.match(guestGateSource, /navigate\('\/login-as-user'/);
});

test('P2: Spa & Physiotherapy scheduling redirects unauthenticated users to /login-as-user', () => {
  const topicSource = fs.readFileSync(
    path.join(frontendSrc, 'components/Screens/PublicTopicPage.jsx'),
    'utf8'
  );
  assert.match(topicSource, /useAuth/);
  assert.match(topicSource, /if \(!isLoggedIn\)[\s\S]*navigate\('\/login-as-user'/);
  assert.match(topicSource, /\/api\/wellness\/bookings/);
});

test('P2: AyurSetuMedicines has 42 medicines (6 across 7 categories) and uses /api/wellness/ayur-orders', () => {
  const ayurSource = fs.readFileSync(
    path.join(frontendSrc, 'components/Medicines/AyurSetuMedicines.jsx'),
    'utf8'
  );
  const categories = [
    'Immunity',
    'Digestion',
    'Stress & Sleep',
    'Diabetes',
    'Joint Pain',
    'Liver & Detox',
    'Hair Care',
  ];

  for (const cat of categories) {
    const count = (ayurSource.match(new RegExp(`category:\\s*'${cat}'`, 'g')) || []).length;
    assert.equal(count, 6, `Expected 6 medicines in category ${cat}, found ${count}`);
  }
  assert.match(ayurSource, /if \(!isAuthenticated\)[\s\S]*navigate\('\/login-as-user'/);
  assert.match(ayurSource, /\/api\/wellness\/ayur-orders/);
});
