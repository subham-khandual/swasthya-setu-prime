const path = require('path');
const resolveServerPkg = (pkg) => require.resolve(pkg, { paths: [__dirname, path.resolve(__dirname, '../server')] });
const { rateLimit, ipKeyGenerator } = require(resolveServerPkg('express-rate-limit'));
const { RedisStore } = require(resolveServerPkg('rate-limit-redis'));
const { redisClient, connectRedis } = require('../server/config/redis');

const createStore = (prefix) => redisClient && new RedisStore({
  prefix,
  sendCommand: (...args) => redisClient.sendCommand(args),
});

const normalizeEmail = (req) => String(req.body?.email || '').trim().toLowerCase();

const authIpRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  skipSuccessfulRequests: true,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: createStore('swasthya:rl:auth-ip:'),
});

const authAccountRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const address = ipKeyGenerator(req.ip);
    const identity = normalizeEmail(req);
    return `${address}:${identity}`;
  },
  store: createStore('swasthya:rl:auth-account:'),
});

// Protects against distributed brute-force attacks rotating IPs against a single account.
const authEmailRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  skipSuccessfulRequests: true,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => normalizeEmail(req) || ipKeyGenerator(req.ip),
  store: createStore('swasthya:rl:auth-email:'),
});

// Limits account creation and external OAuth sync even on successful 2xx responses.
const authSignupRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: createStore('swasthya:rl:auth-signup:'),
});

// Limits authenticated session mutations such as role updates and logout.
const authWriteRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: createStore('swasthya:rl:auth-write:'),
});

// Limits payment, order, and billing endpoints (100 requests per 3 minutes).
const paymentRateLimiter = rateLimit({
  windowMs: 3 * 60 * 1000,
  limit: 100,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const address = ipKeyGenerator(req.ip);
    const actor = req.session?.user?.userId || req.session?.doctor?.id || 'anon';
    return `${address}:${actor}`;
  },
  store: createStore('swasthya:rl:payment:'),
});

// Limits multipart file uploads and prescription scanning before multer runs.
const uploadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: createStore('swasthya:rl:upload:'),
});

// Limits emergency, blood, ambulance, and notification endpoints.
const emergencyRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 60,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: createStore('swasthya:rl:emergency:'),
});

// Limits AI chat proxy requests to prevent LLM quota abuse.
const aiRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: false,
  passOnStoreError: false,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const address = ipKeyGenerator(req.ip);
    const actor = req.session?.user?.userId || req.session?.doctor?.id || 'anon';
    return `${address}:${actor}`;
  },
  store: createStore('swasthya:rl:ai:'),
});

const connectRateLimitStore = async () => {
  await connectRedis();
};

module.exports = {
  authIpRateLimiter,
  authAccountRateLimiter,
  authEmailRateLimiter,
  authSignupRateLimiter,
  authWriteRateLimiter,
  paymentRateLimiter,
  uploadRateLimiter,
  emergencyRateLimiter,
  aiRateLimiter,
  connectRateLimitStore,
};
