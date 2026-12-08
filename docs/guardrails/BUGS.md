# BUGS.md

Running ledger of discovered bugs, regressions, and their current status.

## Fixed in This Session

| ID | Issue | Location | Fix Applied |
| :--- | :--- | :--- | :--- |
| **BUG-01** | Auth account rate limiter (`ip:email`) bypassable via IP rotation; signup/google-sync skipped on 2xx. | `security/rateLimiter.js`, `server/app.js` | Added `authEmailRateLimiter` (email-only) and `authSignupRateLimiter` (`skipSuccessfulRequests: false`). |
| **BUG-02** | `POST /api/orders` trusted client `totalAmount`, accepted fake `paymentIntentId` as `'Paid'`, and lacked auth. | `server/routes/order.js` | Added session auth, Stripe `retrieve` + replay check (`409`), DB price calculation, atomic stock + rollback. |
| **BUG-03** | `Checkout.js` set fake `pi_TEST_MODE_BYPASS_123_secret_123` and `DEMO_` order confirmation on errors, and omitted `withCredentials`. | `frontend/src/components/Medicines/Checkout.js` | Removed fake bypasses, added `toast.error` and `{ withCredentials: true }`. |
| **BUG-04** | `Blood` partial allocation deleted/deducted inventory without rollback on failure; guest `POST /donate` crashed on `req.session.user`. | `server/routes/blood.js` | Added atomic `findOneAndUpdate` + rollback if `remaining > 0`, and safe `req.session?.user` handling. |
| **BUG-05** | `Ambulance` double-booking race condition and terminal booking reopening. | `server/routes/ambulance.js` | Added atomic `findOneAndUpdate` + rollback and `ALLOWED_BOOKING_TRANSITIONS`. |
| **BUG-06** | `PUT /api/patients/:id` and `PUT /api/doctors/:id` wiped omitted boolean/number fields to `false`/`0`; `GET /patients/:id` auto-created demo records. | `server/routes/patient.js`, `doctorProfile.js` | Guarded updates with `!== undefined`, safe `JSON.parse`, and returned `404` for missing patients. |
| **BUG-07** | `security/helmet.js` & `rateLimiter.js` failed with `Cannot find module 'helmet'` under `pnpm` isolation. | `security/helmet.js`, `rateLimiter.js` | Added `require.resolve(..., { paths: [__dirname, '../server'] })`. |
| **BUG-08** | `PublicLandingPage.jsx` hero/process images lacked framed sizing CSS. | `PublicLandingPage.jsx`, `LandingPage.css` | Moved hero image inside `.hero-grid` and styled `.clay-v5` `4:3` Claymorphism frames. |

## Open / Remaining Risks

| ID | Issue | Location | Status |
| :--- | :--- | :--- | :--- |
| **OPEN-01** | `server/uploads/` has no Docker volume persistence and is served publicly without auth. | `docker/docker-compose.yml`, `server/app.js#L86` | Open |
| **OPEN-02** | `docker-compose.yml` defaults `NODE_ENV=development` and lacks `server`/`frontend` healthchecks. | `docker/docker-compose.yml` | Open |
| **OPEN-03** | Hardcoded Firebase API key fallback in `server/routes/auth.js#L60` and `!.env.production` in `.gitignore#L39`. | `server/routes/auth.js`, `.gitignore` | Open |
| **OPEN-04** | `accident.js`, `notification.js`, and `bloodTest.js` still lack session/role auth and transition guards. | `server/routes/accident.js`, `notification.js`, `bloodTest.js` | Open |
| **OPEN-05** | Browser HMR stale cache can throw `Cannot read properties of undefined (reading 'call')` on removed `SmoothScrollLenis.jsx` until hard reload / `.cache` clear. | Browser / `frontend/node_modules/.cache` | Operational note |
