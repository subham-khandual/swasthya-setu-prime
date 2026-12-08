const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const serverDir = path.resolve(__dirname, '../../server');
const securityDir = path.resolve(__dirname, '../../security');

const createMockRes = () => {
  const res = {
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
  };
  return res;
};

const runRouter = (router, method, url, { body = {}, params = {}, session = {} } = {}) =>
  new Promise((resolve, reject) => {
    const req = {
      method: method.toUpperCase(),
      url,
      originalUrl: url,
      body,
      params,
      session,
      headers: {},
      ip: '127.0.0.1',
      get(header) {
        return this.headers[header.toLowerCase()];
      },
    };
    const res = createMockRes();
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);
    res.json = (payload) => {
      originalJson(payload);
      resolve(res);
      return res;
    };
    res.send = (payload) => {
      originalSend(payload);
      resolve(res);
      return res;
    };
    router.handle(req, res, (err) => {
      if (err) return reject(err);
      return resolve(res);
    });
  });

test('security/rateLimiter exports all expected limiters', () => {
  const rl = require(path.join(securityDir, 'rateLimiter'));
  for (const key of [
    'authIpRateLimiter',
    'authAccountRateLimiter',
    'authEmailRateLimiter',
    'authSignupRateLimiter',
    'authWriteRateLimiter',
    'paymentRateLimiter',
    'uploadRateLimiter',
    'emergencyRateLimiter',
  ]) {
    assert.equal(typeof rl[key], 'function', `${key} should be a middleware function`);
  }
});

test('server/app loads cleanly without NODE_PATH overrides', () => {
  const app = require(path.join(serverDir, 'app'));
  assert.equal(typeof app, 'function');
});

test('admin routes reject unauthenticated and non-admin callers with 403', async () => {
  const adminRouter = require(path.join(serverDir, 'routes/admin'));
  const unauthRes = await runRouter(adminRouter, 'GET', '/stats');
  assert.equal(unauthRes.statusCode, 403);

  const userRes = await runRouter(adminRouter, 'GET', '/users', {
    session: { user: { userId: '507f1f77bcf86cd799439011', userType: 'donor' } },
  });
  assert.equal(userRes.statusCode, 403);
});

test('order routes enforce authentication, IDOR protection, and positive integer quantities', async () => {
  const orderRouter = require(path.join(serverDir, 'routes/order'));

  const unauthOrder = await runRouter(orderRouter, 'POST', '/', { body: { items: [] } });
  assert.equal(unauthOrder.statusCode, 401);

  const idorRes = await runRouter(orderRouter, 'GET', '/user/507f1f77bcf86cd799439011', {
    session: { user: { userId: '507f1f77bcf86cd799439099', userType: 'donor' } },
  });
  assert.equal(idorRes.statusCode, 403);

  const badQtyRes = await runRouter(orderRouter, 'POST', '/', {
    session: { user: { userId: '507f1f77bcf86cd799439011', userType: 'donor' } },
    body: { items: [{ medicineId: 'med_1', quantity: -5 }] },
  });
  assert.equal(badQtyRes.statusCode, 400);
});

test('billing routes enforce staff/admin access and reject invalid amounts', async () => {
  const billingRouter = require(path.join(serverDir, 'routes/billing'));

  const nonStaffRes = await runRouter(billingRouter, 'POST', '/', {
    session: { user: { userId: '507f1f77bcf86cd799439011', userType: 'donor' } },
    body: { patientId: '507f1f77bcf86cd799439011', hospital: 'City', service: 'OPD', amount: 100 },
  });
  assert.equal(nonStaffRes.statusCode, 403);

  const negAmountRes = await runRouter(billingRouter, 'POST', '/', {
    session: { user: { userId: '507f1f77bcf86cd799439011', userType: 'admin' } },
    body: { patientId: '507f1f77bcf86cd799439011', hospital: 'City', service: 'OPD', amount: -10 },
  });
  assert.equal(negAmountRes.statusCode, 400);
});

test('accident, notification, and bloodTest routes enforce auth and ownership', async () => {
  const accidentRouter = require(path.join(serverDir, 'routes/accident'));
  const notifRouter = require(path.join(serverDir, 'routes/notification'));
  const bloodTestRouter = require(path.join(serverDir, 'routes/bloodTest'));

  const accListRes = await runRouter(accidentRouter, 'GET', '/accidents');
  assert.equal(accListRes.statusCode, 403);

  const notifUnauth = await runRouter(notifRouter, 'GET', '/507f1f77bcf86cd799439011');
  assert.equal(notifUnauth.statusCode, 401);

  const notifIdor = await runRouter(notifRouter, 'GET', '/507f1f77bcf86cd799439011', {
    session: { user: { userId: '507f1f77bcf86cd799439099', userType: 'donor' } },
  });
  assert.equal(notifIdor.statusCode, 403);

  const btUnauth = await runRouter(bloodTestRouter, 'POST', '/book', { body: {} });
  assert.equal(btUnauth.statusCode, 401);

  const btIdor = await runRouter(bloodTestRouter, 'GET', '/my-tests/userA', {
    session: { user: { userId: 'userB', userType: 'donor' } },
  });
  assert.equal(btIdor.statusCode, 403);
});
