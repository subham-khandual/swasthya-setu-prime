const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const { RedisStore: SessionRedisStore } = require('connect-redis');
const { redisClient } = require('./config/redis');
const corsOptions = require('../security/cors');
const securityHeaders = require('../security/helmet');
const {
  authIpRateLimiter,
  authAccountRateLimiter,
  authEmailRateLimiter,
  authSignupRateLimiter,
  authWriteRateLimiter,
  paymentRateLimiter,
  uploadRateLimiter,
  emergencyRateLimiter,
  aiRateLimiter,
} = require('../security/rateLimiter');
const createCsrfGuard = require('../security/csrf');
const { sanitizeRequest } = require('../security/sanitize');
const { isProduction, trustProxy, allowedOrigins, isOriginAllowed } = require('./config/appConfig');

const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctor');
const bloodRoutes = require('./routes/blood');
const accidentRoutes = require('./routes/accident');
const patientRoutes = require("./routes/patient");
const doctorProfileRoutes = require("./routes/doctorProfile");
const adminRoutes = require("./routes/admin");
const medicineRoutes = require('./routes/medicine');
const orderRoutes = require('./routes/order');
const billingRoutes = require('./routes/billing');
const notificationRoutes = require('./routes/notification');
const ambulanceRoutes = require('./routes/ambulance');
const bloodTestRoutes = require('./routes/bloodTest');
const aiRoutes = require('./routes/ai');
const configRoutes = require('./routes/config');
const wellnessRoutes = require('./routes/wellness');

const app = express();
app.disable('x-powered-by');
if (trustProxy) app.set('trust proxy', 1);

// Stripe webhook requires raw request body for signature verification (before express.json & CSRF)
app.post('/api/orders/webhook', paymentRateLimiter, express.raw({ type: 'application/json' }), orderRoutes.handleStripeWebhook);

// Middleware
app.use(express.json({ limit: '1mb' }));
app.use(securityHeaders);

app.use(cors({
  ...corsOptions,
  origin: (origin, callback) => callback(null, isOriginAllowed(origin)),
}));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(sanitizeRequest);

const sessionSecret = process.env.SESSION_SECRET || (() => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET is required in production');
  }
  console.warn("WARNING: SESSION_SECRET is missing. Generating a temporary random secret key for this session.");
  return require('crypto').randomBytes(32).toString('hex');
})();

if (isProduction && sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters in production');
}

const sessionOptions = {
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 12
  },
  name: isProduction ? '__Host-swasthya.sid' : 'swasthya.sid',
};

if (isProduction) {
  sessionOptions.store = new SessionRedisStore({
    client: redisClient,
    prefix: 'swasthya:sess:',
    ttl: 60 * 60 * 12,
  });
}

app.use(session(sessionOptions));

app.use('/api', createCsrfGuard(allowedOrigins, { allowLocalhostInDev: !isProduction }));

const requireUploadAuth = (req, res, next) => {
  if (req.session?.user || req.session?.doctor) return next();
  return res.status(401).json({ error: 'Authentication required to access uploaded files' });
};

app.use(
  '/uploads',
  requireUploadAuth,
  express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'deny',
    setHeaders: (res, filePath) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      const ext = path.extname(filePath).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp', '.pdf'].includes(ext)) {
        res.setHeader('Content-Disposition', 'attachment');
      }
    },
  })
);

// Routes
app.use('/api/auth/login', authIpRateLimiter, authAccountRateLimiter, authEmailRateLimiter);
app.use('/api/auth/userAuth', authSignupRateLimiter);
app.use('/api/auth/google-sync', authSignupRateLimiter);
app.use('/api/auth/update-role', authWriteRateLimiter);
app.use('/api/auth/logout', authWriteRateLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/doctor/doctor-login', authIpRateLimiter, authAccountRateLimiter, authEmailRateLimiter);
app.use('/api/doctor/doctor-registration', authSignupRateLimiter);
app.use('/api/doctor', doctorRoutes);
app.use('/api/blood', emergencyRateLimiter, bloodRoutes);
app.use('/api/accident', emergencyRateLimiter, accidentRoutes);
app.use('/api/admin/request-otp', authIpRateLimiter, authEmailRateLimiter);
app.use('/api/admin/verify-otp-set-password', authIpRateLimiter, authEmailRateLimiter);
app.use('/api/admin/login', authIpRateLimiter, authAccountRateLimiter, authEmailRateLimiter);
app.use('/api/admin', adminRoutes);
app.use('/api/medicines/scan-prescription', uploadRateLimiter);
app.use('/api/medicines', medicineRoutes);
app.use('/api/orders', paymentRateLimiter, orderRoutes);
app.use('/api/billing', paymentRateLimiter, billingRoutes);
app.use('/api/notifications', emergencyRateLimiter, notificationRoutes);
app.use('/api/ambulance', emergencyRateLimiter, ambulanceRoutes);
app.use('/api/blood-tests', emergencyRateLimiter, bloodTestRoutes);
app.use('/api/ai', aiRateLimiter, aiRoutes);
app.use('/api/config', configRoutes);
app.use('/api/wellness', authWriteRateLimiter, wellnessRoutes);
app.post('/api/patients', uploadRateLimiter);
app.put('/api/patients/:id', uploadRateLimiter);
app.use('/api', patientRoutes);
app.post('/api/doctors', uploadRateLimiter);
app.put('/api/doctors/:id', uploadRateLimiter);
app.use('/api', doctorProfileRoutes);

// Root Route
app.get("/", (req, res) => {
  res.send("Swasthya Setu Backend Server Running 🚀");
});

// Safe JSON error handler (prevents stack trace leaks)
app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error('Unhandled server error:', err);
  }
  return res.status(status).json({
    error: status >= 500 ? 'Internal Server Error' : (err.message || 'Bad Request'),
  });
});

module.exports = app;
