const isProduction = process.env.NODE_ENV === 'production';

const parseOrigins = (raw) =>
  String(raw || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

const productionOrigins = parseOrigins(process.env.FRONTEND_URL);
const devOrigins = parseOrigins(
  process.env.DEV_FRONTEND_URLS || 'http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:3003,http://localhost:3004,http://localhost:3005'
);

if (isProduction && productionOrigins.length === 0) {
  throw new Error('FRONTEND_URL must list the trusted frontend origin(s) in production');
}

const allowedOrigins = isProduction
  ? productionOrigins
  : Array.from(new Set([...devOrigins, ...productionOrigins]));

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = String(origin).trim().replace(/\/$/, '');
  if (allowedOrigins.includes(normalized)) return true;
  return !isProduction && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized);
};

const getAdminEmail = () => String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();

const getPublicConfig = () => ({
  adminEmail: getAdminEmail(),
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
  firebaseConfig: {
    apiKey: process.env.FIREBASE_API_KEY || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.FIREBASE_APP_ID || '',
    measurementId: process.env.FIREBASE_MEASUREMENT_ID || '',
  },
});

module.exports = {
  port: Number(process.env.PORT || 2001),
  isProduction,
  trustProxy: isProduction || process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true',
  allowedOrigins,
  isOriginAllowed,
  getAdminEmail,
  getPublicConfig,
  groqApiUrl: process.env.GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions',
  groqDefaultModel: process.env.GROQ_DEFAULT_MODEL || 'llama-3.1-8b-instant',
  groqAllowedModels: String(
    process.env.GROQ_ALLOWED_MODELS || 'llama-3.1-8b-instant,llama-3.3-70b-versatile,mixtral-8x7b-32768'
  )
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean),
};
