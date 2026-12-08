# COLD-PATHS.md

## 1. Purpose

This document catalogs cold paths in **Swasthya Setu**: rarely executed, conditional, fallback, recovery, background, environment-specific, admin-only, lazy-loaded, and potentially unused code paths. Knowing these paths prevents accidental regressions when modifying core modules.

## 2. Repository Context

- **Stack:** React SPA (`frontend/`), Express API (`server/`), MongoDB/Mongoose (`server/models/`), Redis (`server/config/redis.js`), Nginx (`nginx/nginx.conf`), Docker (`docker/`), PM2 (`pm2/`).
- **Scanned Modules:** `server/server.js`, `server/app.js`, `server/routes/*`, `server/middleware/*`, `server/utils/*`, `server/scripts/*`, `security/*`, `frontend/src/App.js`, `frontend/src/components/routes.js`, `frontend/src/firebase.js`, `frontend/src/components/Medicines/Checkout.js`, `k6/*`.

## 3. Cold Path Classification

- **Confirmed Cold Paths:** Verified conditional, admin, environment-specific, or background paths in active code.
- **Potential Cold Paths:** Suspicious or rarely triggered paths needing runtime metrics.
- **Fallback / Recovery Paths:** Alternative execution when primary services/lookups fail.
- **Legacy / Potentially Dead Paths:** Unwired or commented/unused code requiring verification before any removal.

## 4. Confirmed Cold Paths

| Feature / Path | Location | Trigger Condition | Impact if Broken | Frequency |
| :--- | :--- | :--- | :--- | :--- |
| **Default Ambulance Auto-Seeding** | `server/server.js#L17-L35` | Runs at server startup ONLY when `Ambulance.countDocuments() === 0`. | Fresh deployments start with zero ambulances, breaking `/api/ambulance/book`. | Once per empty DB |
| **Default Patient Demo Auto-Creation** | `server/routes/patient.js#L132-L165` | `GET /api/patients/:id` when `Patient.findById(id)` returns `null`. | Demo patient profile fails to load on fresh DB; also causes DB bloat if abused. | Conditional (missing ID) |
| **Admin Dashboard & Stats APIs** | `server/routes/admin.js#L12-L58` | Requests to `/api/admin/stats`, `/users`, `/doctors`. | Admin dashboard fails to load user/doctor counts and lists. | Low (admin only) |
| **Public Accident & Ambulance Tracking** | `server/routes/accident.js#L40-L50`, `server/routes/ambulance.js#L109-L123` | `GET /api/accident/track/:token`, `GET /api/ambulance/tracking/:token`. | External emergency tracking links (`/track/:token`) stop working. | Conditional |
| **Prescription Scanner Simulation** | `server/routes/medicine.js#L157-L205`, `server/utils/prescriptionAnalyzer.js` | `POST /api/medicines/scan-prescription` with PDF/DOC/DOCX upload; filename checks `'cert'` or `'cough'`. | Prescription upload/scan feature fails. | Unknown |
| **Reactive Blood Match Notifications** | `server/routes/blood.js#L117-L147` | `POST /api/blood/donate` when matching `BloodRequest` has `status` in `['Not Available', 'Pending']` and `userId` set. | Recipients are not notified when matching blood is donated. | Conditional |
| **Deferred Blood Allocation on Completion** | `server/routes/blood.js#L450-L470` | `PATCH /api/blood/mark-request-completed/:id` when request was `Not Available` or `Pending` (not `Approved`). | Previously unfulfilled blood requests cannot be fulfilled later. | Conditional |
| **Route-Level Code Splitting (`React.lazy`)** | `frontend/src/components/routes.js#L6-L74` | Navigating to any lazy-loaded React route. | Route fails to render if chunk fails to load. | Per-navigation |
| **Production-Only Security Controls** | `server/app.js#L28-L80`, `server/config/redis.js#L6-L8`, `security/helmet.js#L20` | `NODE_ENV === 'production'`: enables `trust proxy`, `SessionRedisStore`, `__Host-` secure cookies, `FRONTEND_URL`/`SESSION_SECRET`/`REDIS_URL` strict checks, CSP `upgradeInsecureRequests`. | **High risk:** Dev/Docker default (`NODE_ENV=development`) never exercises these paths until production! | Prod startup/requests |

## 5. Potential Cold Paths

- **Firebase Analytics Idle Loader** (`frontend/src/firebase.js#L18-L30`): Uses `window.requestIdleCallback` (with `setTimeout(..., 3000)` fallback) to dynamically import `firebase/analytics` only in browser idle time.
- **Doctor Profile Full CRUD** (`server/routes/doctorProfile.js#L57-L183`): Separate from `server/routes/doctor.js` auth/basic registration; handles 5-file multipart uploads (`profilePhoto`, `medCouncilCert`, `medicalLicense`, `digitalSignature`, `idProof`).
- **Doctor Role `update-role` & `google-sync` Auto-Registration** (`server/routes/auth.js#L52-L139`): Executes only on first Google sign-in or explicit role switch.

## 6. Fallback and Recovery Paths

- **Ephemeral `SESSION_SECRET` Fallback** (`server/app.js#L48-L54`): Generates random 32-byte hex secret in non-production if `SESSION_SECRET` is unset (logs warning; invalidates all sessions on restart).
- **Rate-Limiter In-Memory Fallback** (`security/rateLimiter.js#L5-L8`): Uses `express-rate-limit` default `MemoryStore` when `redisClient` is `null` (`REDIS_URL` unset).
- **Mock Medicine Fallback in Payment Intent** (`server/routes/order.js#L29-L39`): If `Medicine.findById` returns `null` and `item.medicineId.startsWith('med_')`, falls back to hardcoded price `100`.
- **Checkout Error Bypass Fallbacks** (`frontend/src/components/Medicines/Checkout.js#L434-L440,L489-L494`): On `create-payment-intent` error, sets fake `'pi_TEST_MODE_BYPASS_123_secret_123'`; on `POST /api/orders` error, navigates to `/order-confirmation/DEMO_${Date.now()}`.
- **Blood Donation Location Fallback** (`server/routes/blood.js#L38-L41`): `allocateFromDonations` falls back to any location if same-location units are insufficient.
- **Invalid `userId` Graceful Empty Return** (`server/routes/notification.js#L13-L16`): Returns `[]` instead of 400 on invalid ObjectId.
- **BloodTest Default Metrics Fallback** (`server/server.js#L71-L75`): Populates `rbc` and `hemoglobin` if test names don't match CBC/glucose/lipid keywords.

## 7. Feature Flags and Optional Modules

- **Stripe Optional Initialization** (`server/routes/order.js#L3-L10`): If `STRIPE_SECRET_KEY` is unset, `stripe` stays `null` (server boots, but `create-payment-intent` returns 500).
- **Redis Optional Initialization** (`server/config/redis.js#L4-L10`): Optional in non-production (`REDIS_URL` unset), mandatory in production.

## 8. Background and Scheduled Execution

- **BloodTest Report Processor** (`server/server.js#L42-L85`): `setInterval` every 10,000ms querying `BloodTest.find({ status: 'Pending', reportReadyAt: { $lte: now } })`, generating simulated lab values, and marking `Completed`.
- **CI Weekly Security Audit** (`.github/workflows/security-scan.yml#L6-L7`): Cron `'0 6 * * 1'` running `pnpm audit --audit-level high`.

## 9. Legacy and Potentially Dead Code

*(Do not delete without runtime/usage verification.)*

- **`require('socket.io')`** (`server/server.js#L6`): Imported with comment *"If you're using Socket.IO, you'll need to implement it properly"*, never attached to HTTP server.
- **`isAdmin` Middleware** (`server/middleware/authMiddleware.js`): Imported in `admin.js`, `doctor.js`, `patient.js` but never attached to any route.
- **`server/middleware/multerConfig.js`**: Defines patient upload `multer` config, while `server/routes/patient.js` defines its own inline `multer` config (`multerConfig.js` appears unimported in routes — requires verification).
- **`server/scripts/*`**: 9 standalone maintenance/debug scripts (`check_tests.js`, `checkAmbulances.js`, `debugHex.js`, `debugRaw.js`, `list_dbs.js`, `listCollections.js`, `listDbs.js`, `seedAmbulance.js`, `updateUserType.js`).
- **Commented-out Route** (`frontend/src/components/routes.js#L37`): `// const AppointmentDetails = ...` (re-declared at line 68).
- **Empty `mobile/src`:** `mobile/package.json` is referenced in `Dockerfile.server`/`Dockerfile.frontend`, but `mobile/src` does not exist.

## 10. Dependencies and Impact

- Removing `server.js` ambulance seeding breaks cold-start ambulance booking.
- Removing `NODE_ENV === 'production'` branches breaks production Redis sessions, `trust proxy`, and secure cookies.
- Disabling `order.js` `med_` fallback or `Checkout.js` fallback changes behavior when DB is unseeded (needs coordinated fix).

## 11. Verification Gaps

- No runtime APM/access logs available to measure actual execution frequency of `doctorProfile.js`, `bloodTest.js`, `accident.js`, or `scripts/*`.
- `k6/` load test scripts (`load-test.js`, `spike-test.js`, `stress-test.js`) were listed but not executed.

## 12. Safety Recommendations

- Add structured logging/metrics around `NODE_ENV=production` startup, `BloodTest` background worker, and fallback paths (`med_`, `Checkout.js` error catch).
- Test production Docker profile (`NODE_ENV=production` + Redis + `trust proxy`) in staging before release.

## 13. Analysis Limitations

- Static read-only inspection only; no runtime execution, DB inspection, or traffic profiling performed.

## 14. Last Analysis

- **Date:** 2026-11-27
- **Scope:** Full repository static scan (`server/`, `security/`, `frontend/src/`, `docker/`, `nginx/`, `pm2/`, `.github/`). No existing source code or configuration was modified.
