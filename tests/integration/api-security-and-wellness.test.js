const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const serverDir = path.resolve(__dirname, '../../server');

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  headers: {},
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
  send(payload) {
    this.body = payload;
    return this;
  },
  setHeader(name, value) {
    this.headers[name] = value;
  },
});

const runRouter = (router, method, url, { body = {}, params = {}, query = {}, session = {} } = {}) =>
  new Promise((resolve, reject) => {
    const req = {
      method: method.toUpperCase(),
      url,
      originalUrl: url,
      body,
      params,
      query,
      session,
      headers: {},
      ip: '127.0.0.1',
      get(header) {
        return this.headers[header.toLowerCase()];
      },
    };
    const res = createMockRes();
    const origJson = res.json.bind(res);
    const origSend = res.send.bind(res);
    res.json = (payload) => {
      origJson(payload);
      resolve(res);
      return res;
    };
    res.send = (payload) => {
      origSend(payload);
      resolve(res);
      return res;
    };
    router.handle(req, res, (err) => {
      if (err) return reject(err);
      resolve(res);
    });
  });

test('P0: blood routes reject unauthenticated requests with 401', async () => {
  const bloodRouter = require(path.join(serverDir, 'routes/blood'));
  const checks = [
    ['GET', '/donations'],
    ['GET', '/requests'],
    ['GET', '/request-blood'],
    ['POST', '/donate'],
    ['POST', '/request'],
    ['POST', '/request-blood'],
  ];

  for (const [method, url] of checks) {
    const res = await runRouter(bloodRouter, method, url, { session: {} });
    assert.equal(res.statusCode, 401, `Expected 401 for ${method} /api/blood${url}`);
  }
});

test('P0: ambulance booking and call-log routes reject unauthenticated requests with 401', async () => {
  const ambulanceRouter = require(path.join(serverDir, 'routes/ambulance'));
  for (const url of ['/book', '/call-log']) {
    const res = await runRouter(ambulanceRouter, 'POST', url, { session: {} });
    assert.equal(res.statusCode, 401, `Expected 401 for POST /api/ambulance${url}`);
  }
});

test('P0: ai chat and accident reporting reject unauthenticated requests with 401', async () => {
  const aiRouter = require(path.join(serverDir, 'routes/ai'));
  const aiRes = await runRouter(aiRouter, 'POST', '/chat', {
    session: {},
    body: { messages: [{ role: 'user', content: 'hello' }] },
  });
  assert.equal(aiRes.statusCode, 401, 'Expected 401 for POST /api/ai/chat');

  const accidentRouter = require(path.join(serverDir, 'routes/accident'));
  const accRes = await runRouter(accidentRouter, 'POST', '/accidents', {
    session: {},
    body: { city: 'Bhubaneswar', state: 'Odisha' },
  });
  assert.equal(accRes.statusCode, 401, 'Expected 401 for POST /api/accident/accidents');
});

test('P1: wellness routes reject unauthenticated requests with 401', async () => {
  const wellnessRouter = require(path.join(serverDir, 'routes/wellness'));
  const checks = [
    ['GET', '/my-records'],
    ['POST', '/bookings'],
    ['DELETE', '/bookings/SS-123456'],
    ['POST', '/ayur-orders'],
  ];

  for (const [method, url] of checks) {
    const res = await runRouter(wellnessRouter, method, url, { session: {} });
    assert.equal(res.statusCode, 401, `Expected 401 for ${method} /api/wellness${url}`);
  }
});

test('P1: wellness booking & ayur-order validate payloads and persist via model when authenticated', async () => {
  const WellnessBooking = require(path.join(serverDir, 'models/WellnessBooking'));
  const wellnessRouter = require(path.join(serverDir, 'routes/wellness'));

  const origCreate = WellnessBooking.create;
  const origFind = WellnessBooking.find;
  const origFindOneAndDelete = WellnessBooking.findOneAndDelete;

  const stored = [];
  WellnessBooking.create = async (doc) => {
    const saved = { _id: '65f000000000000000000001', ...doc };
    stored.push(saved);
    return saved;
  };
  WellnessBooking.find = (query) => ({
    sort: () => ({
      limit: async () => stored.filter((r) => r.userId === query.userId),
    }),
  });
  WellnessBooking.findOneAndDelete = async (filter) => {
    const idx = stored.findIndex(
      (r) => (r._id === filter._id || r.bookingCode === filter.bookingCode) && r.userId === filter.userId
    );
    if (idx === -1) return null;
    return stored.splice(idx, 1)[0];
  };

  try {
    const authSession = { user: { userId: 'user-qa-001', userType: 'user' } };

    // Bad booking payload -> 400
    const badBooking = await runRouter(wellnessRouter, 'POST', '/bookings', {
      session: authSession,
      body: { category: 'invalid', therapyTitle: '' },
    });
    assert.equal(badBooking.statusCode, 400);

    // Valid Spa booking -> 201
    const goodBooking = await runRouter(wellnessRouter, 'POST', '/bookings', {
      session: authSession,
      body: {
        category: 'medicalSpa',
        therapyTitle: 'Swedish Relaxation Massage',
        specialistName: 'Dr. Ananya Verma (MD Wellness)',
        mode: 'In-Clinic Spa Suite',
        date: '2026-12-10',
        timeSlot: '10:00 AM',
      },
    });
    assert.equal(goodBooking.statusCode, 201);
    assert.match(goodBooking.body.bookingCode, /^SS-\d{6}$/);

    // Valid AyurSetu order -> 201
    const goodOrder = await runRouter(wellnessRouter, 'POST', '/ayur-orders', {
      session: authSession,
      body: {
        name: 'Triphala Churna',
        category: 'Digestion',
        form: 'Herbal Powder • 200 g',
        quantity: 2,
        unitPrice: 149,
      },
    });
    assert.equal(goodOrder.statusCode, 201);
    assert.equal(goodOrder.body.totalAmount, 298);
    assert.match(goodOrder.body.bookingCode, /^AYUR-\d{6}$/);

    // Fetch records -> 2
    const fetched = await runRouter(wellnessRouter, 'GET', '/my-records', {
      session: authSession,
    });
    assert.equal(fetched.statusCode, 200);
    assert.equal(fetched.body.length, 2);

    // Cancel booking -> 200
    const cancelled = await runRouter(wellnessRouter, 'DELETE', `/bookings/${goodBooking.body.bookingCode}`, {
      session: authSession,
      params: { id: goodBooking.body.bookingCode },
    });
    assert.equal(cancelled.statusCode, 200);
  } finally {
    WellnessBooking.create = origCreate;
    WellnessBooking.find = origFind;
    WellnessBooking.findOneAndDelete = origFindOneAndDelete;
  }
});

test('P0: admin audit-logs requires admin role and stripe webhook rejects missing signature', async () => {
  const adminRouter = require(path.join(serverDir, 'routes/admin'));
  const auditRes = await runRouter(adminRouter, 'GET', '/audit-logs', {
    session: { user: { _id: 'u1', userType: 'user' } },
  });
  assert.equal(auditRes.statusCode, 403, 'Expected 403 for non-admin /api/admin/audit-logs');

  const orderRouter = require(path.join(serverDir, 'routes/order'));
  assert.equal(typeof orderRouter.handleStripeWebhook, 'function');
  const webhookRes = {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
  await orderRouter.handleStripeWebhook({ headers: {}, body: Buffer.from('{}') }, webhookRes);
  assert.ok([400, 503].includes(webhookRes.statusCode), `Expected 400 or 503, got ${webhookRes.statusCode}`);
});
