const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { sanitizeValue, normalizeQueryParams } = require('../../security/sanitize');
const {
  isValidGmail,
  isStrongPassword,
  isValidIndianPhone,
  isValidName,
  isValidOtp,
} = require('../../security/validateInput');
const app = require('../app');

test('sanitizeValue strips NoSQL operator and dotted keys', () => {
  const dirty = {
    email: 'user@gmail.com',
    $gt: '',
    'nested.key': 'bad',
    __proto__: { polluted: true },
    profile: { $ne: null, name: 'Subham' },
  };
  const clean = sanitizeValue(dirty);
  assert.equal(clean.email, 'user@gmail.com');
  assert.equal('$gt' in clean, false);
  assert.equal('nested.key' in clean, false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
  assert.deepEqual(clean.profile, { name: 'Subham' });
});

test('sanitizeValue strips XSS script tags and javascript URIs', () => {
  const dirty = '<script>alert(1)</script>Subham';
  const clean = sanitizeValue(dirty);
  assert.equal(clean, 'Subham');
  assert.equal(sanitizeValue('javascript:alert(1)'), 'alert(1)');
});

test('normalizeQueryParams prevents HPP array pollution', () => {
  const normalized = normalizeQueryParams({ role: ['user', 'admin'], q: 'fever' });
  assert.deepEqual(normalized, { role: 'admin', q: 'fever' });
});

test('validateInput enforces Gmail, strong password, Indian phone, name, and OTP', () => {
  assert.equal(isValidGmail('assistantsayraa@gmail.com'), true);
  assert.equal(isValidGmail('user@yahoo.com'), false);

  assert.equal(isStrongPassword('Strong@123'), true);
  assert.equal(isStrongPassword('weak123'), false);

  assert.equal(isValidIndianPhone('9876543210'), true);
  assert.equal(isValidIndianPhone('5123456789'), false);

  assert.equal(isValidName('Dr Subham Sen'), true);
  assert.equal(isValidName('A'), false);

  assert.equal(isValidOtp('123456'), true);
  assert.equal(isValidOtp('12ab'), false);
});

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

test('Live Express app enforces Helmet headers, CSRF guard, RBAC, upload auth, AI bounds, validation, and safe JSON errors', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    // 1. Security Headers
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.headers.get('x-powered-by'), null);
    assert.equal(rootRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(rootRes.headers.get('x-frame-options'), 'DENY');
    assert.ok(rootRes.headers.get('content-security-policy'));

    // 2. CSRF Guard blocks cross-site & untrusted Origin
    const csrfCrossSite = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Sec-Fetch-Site': 'cross-site',
      },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
    });
    assert.equal(csrfCrossSite.status, 403);

    const csrfBadOrigin = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
    });
    assert.equal(csrfBadOrigin.status, 403);

    // 3. RBAC & /uploads auth enforcement
    const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`);
    assert.equal(adminUsersRes.status, 403);

    const patientsRes = await fetch(`${baseUrl}/api/patients`);
    assert.equal(patientsRes.status, 403);

    const uploadsRes = await fetch(`${baseUrl}/uploads/secret-report.pdf`);
    assert.equal(uploadsRes.status, 401);

    // 4. AI endpoint input bounds
    const aiBadRoleRes = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'admin', content: 'hack' }] }),
    });
    assert.ok([400, 503].includes(aiBadRoleRes.status));

    // 5. Doctor registration rejects invalid Indian phone & weak password
    const docBadPhoneRes = await fetch(`${baseUrl}/api/doctor/doctor-registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dr Test User',
        email: 'drtest@gmail.com',
        password: 'weak',
        phone: '1234567890',
      }),
    });
    assert.equal(docBadPhoneRes.status, 400);

    // 6. Malformed JSON returns safe JSON error (no HTML stack trace)
    const badJsonRes = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"bad":',
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = await badJsonRes.json();
    assert.equal(typeof badJsonBody.error, 'string');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
