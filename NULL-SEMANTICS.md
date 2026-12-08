# NULL-SEMANTICS.md

## 1. Project Context

- **Stack:** React (CRA) frontend (`frontend/`), Node.js 22 + Express 4 (`server/`), MongoDB 8 via Mongoose 8 (`server/models/`), Redis 8 (`connect-redis`, `rate-limit-redis`).
- **Validation & Parsing:** No schema-level request validation library (no Joi/Zod/express-validator). Express uses `express.json({ limit: '1mb' })` and `express.urlencoded({ extended: false, limit: '1mb' })` (`server/app.js`), plus `multer` for multipart form data.
- **Limitation:** Live MongoDB queries and automated runtime tests were not executed (read-only audit).

## 2. Value Semantics Reference

| Value State | MongoDB / Mongoose Behavior | Application JavaScript Behavior in This Repo |
| :--- | :--- | :--- |
| **DB `null`** | Stored explicitly if field is not `required` (or `required` fails on `null`). | Often treated identically to `undefined` or `""` via truthiness (`if (!field)` or `field \|\| fallback`). |
| **Empty string `""`** | Valid string in MongoDB unless `required: true` (Mongoose treats `""` as failing `required: true` for String). | Passes `typeof x === 'string'`; `JSON.parse(x \|\| "[]")` in `patient.js` and `doctorProfile.js` converts `""` to `[]`. |
| **Whitespace-only `"   "`** | Accepted as non-empty string unless `trim: true` is set (only `Medicine.name` has `trim: true`). | Accepted by `if (!field)` checks! Only `rateLimiter.js` L27 trims `email`. |
| **Missing field (`undefined`)** | Omitted from document unless `default` is defined. | Triggers Mongoose `default` on create; ignored in `$set` unless explicitly assigned. |
| **Explicit `null`** | Does NOT trigger Mongoose `default` (defaults only apply to `undefined`). | Bypasses `default` on create; if passed in `req.body` to `findByIdAndUpdate`, overwrites field with `null`. |
| **Zero (`0`)** | Valid `Number`. | **Danger:** `if (!amount)` (`billing.js` L12) and `parseFloat(x) \|\| 0` (`patient.js` L86-L89) treat `0` as falsy/missing. |
| **`false`** | Valid `Boolean`. | `val === "true" \|\| val === true` (`patient.js` L78-L84) safely normalizes `"false"`/`false` to `false`. |
| **Empty arrays/objects (`[]`, `{}`)** | Stored as empty array/subdoc. | `JSON.parse(val \|\| "[]")` in `patient.js` and `doctorProfile.js`. |

## 3. Database NULL Behavior

- Swasthya Setu uses **MongoDB (NoSQL)**, not SQL. SQL three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`) and `IS NULL` / `COALESCE` do not apply.
- **MongoDB Null Semantics:** `{ field: null }` matches documents where `field` is `null` **or** `field` is missing.
- **Unique Indexes:** `User.email`, `Doctor.email`, `Doctor.contact`, `DoctorProfile.email`, `Ambulance.number`, `AmbulanceBooking.trackingToken`, and `Accident.trackingToken` have `unique: true` without `sparse: true`. Two documents with missing/`null` `Accident.trackingToken` would violate the unique index.
- **Validation Bypass on Update:** `findByIdAndUpdate` does **not** run schema validators or `required` checks unless `{ runValidators: true }` is passed (`billing.js` L81 omits it).

## 4. Field-Level NULL Matrix

| Field | Model / DB Type | Nullable | Empty Allowed | Default | Application Behavior | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `User.email` | `User` / String (`required`, `unique`) | No | No | None | Normalized only in `rateLimiter.js` (`trim().toLowerCase()`), NOT in `auth.js` | `server/models/User.js#L5`, `server/routes/auth.js#L14` |
| `Order.paymentIntentId` | `Order` / String | Yes | Yes | None | Truthiness (`paymentIntentId ? 'Paid' : 'Pending'`) decides order payment status | `server/models/Order.js#L44`, `server/routes/order.js#L98` |
| `Order.userId` | `Order` / ObjectId (`required`) | No | No | None | Falls back to hardcoded `'651abcd1234abcd1234abcd1'` if falsy | `server/models/Order.js#L24`, `server/routes/order.js#L94` |
| `Bill.amount` | `Bill` / Number (`required`) | No | N/A | None | `if (!amount)` rejects `0` as missing; `PATCH` does `Number(updates.amount)` (can become `NaN` if `""` or `"abc"`) | `server/models/Bill.js#L9`, `server/routes/billing.js#L12,L77` |
| `Bill.status` | `Bill` / String (enum) | No (on create) | No | `'Pending'` | `PATCH /api/billing/:id` lacks `runValidators: true`, allowing `null` or `""` | `server/models/Bill.js#L11`, `server/routes/billing.js#L81` |
| `Blood.location` | `Blood` / String (`required`) | No | No | None | `check-availability` converts falsy `location` to `"Any"` | `server/models/Blood.js#L26`, `server/routes/blood.js#L264` |
| `AmbulanceBooking.userId` | `AmbulanceBooking` / ObjectId | Yes | N/A | None | Converted to `undefined` if not a valid ObjectId | `server/models/AmbulanceBooking.js#L4`, `server/routes/ambulance.js#L67-L70` |
| `Patient.dob` | `Patient` / Date (`required`) | No | No | None | `if (patientData.dob) new Date(patientData.dob)` — `""` skips conversion, `null` skips conversion; invalid string yields `Invalid Date` | `server/models/Patient.js#L6`, `server/routes/patient.js#L92` |
| `Patient.weight` / `height` | `Patient` / Number | Yes | N/A | None | `parseFloat(val) \|\| 0` converts `null`, `undefined`, `""`, and `NaN` into `0` | `server/models/Patient.js#L21-L22`, `server/routes/patient.js#L86-L87` |
| `DoctorProfile.consultationFeeOnline` | `DoctorProfile` / Number | Yes | N/A | None | `parseFloat(val) \|\| 0` converts missing/empty/`null` into `0` | `server/models/DoctorProfile.js#L25`, `server/routes/doctorProfile.js#L90` |

## 5. API NULL Contracts

- **Multipart Create/Update (`POST/PUT /api/patients`, `POST/PUT /api/doctors`):** Form-data sends all missing/empty inputs as `""` or omitted keys. Backend coerces booleans via `=== "true"` (missing becomes `false`) and numbers via `parseFloat(...) || 0` (missing/`null` becomes `0`, indistinguishable from real zero).
- **`PATCH /api/billing/:id`:** Spreads `req.body` directly into `findByIdAndUpdate`; explicit `null` overwrites existing fields, and `updates.amount = Number(updates.amount)` turns `null` into `0` and `"abc"` into `NaN`.
- **`GET /api/auth/user`:** Unauthenticated returns HTTP 200 `{ authenticated: false, error: ... }` instead of 401; authenticated returns user fields without `authenticated: true`.

## 6. Create vs Update Semantics

- **Create (`POST /api/patients`, `POST /api/doctors`):** Coerces all omitted boolean/numeric fields to `false` / `0`.
- **Update (`PUT /api/patients/:id`, `PUT /api/doctors/:id`):** Uses the **exact same coercion loop** as `POST` (`patient.js#L198-L209`, `doctorProfile.js#L147-L152`), meaning a partial `PUT` that omits boolean/numeric fields **silently resets existing DB values to `false` and `0`**!

## 7. Query & Filtering Risks

- **`GET /api/blood/inventory` & `POST /api/blood/request/check-availability`:** `if (location)` truthiness check treats `""` and `null` as "all locations" (`"Any"`), whereas `" "` (whitespace) queries for literal location `" "`.
- **`GET /api/notifications/:userId`:** Invalid ObjectId returns HTTP 200 `[]` (`notification.js#L13-L16`) instead of 400, masking client bugs as "no notifications".
- **`GET /api/patients/:id`:** Valid ObjectId not found in DB **creates and saves a hardcoded demo patient** (`patient.js#L132-L165`) instead of returning 404.

## 8. Frontend Rendering Semantics

- `frontend/src/components/Medicines/Checkout.js` L424-L425, L453-L460: When `localStorage.getItem('user')` is `null`, falls back to hardcoded dummy ID `'651abcd1234abcd1234abcd1'`.
- `Checkout.js` L439: On payment intent error, sets fake string `'pi_TEST_MODE_BYPASS_123_secret_123'` instead of `null`/error state.

## 9. Identified Issues

| ID | Severity | Location | Behavior & Root Cause | Impact |
| :--- | :--- | :--- | :--- | :--- |
| **NS-01** | **High** | `server/routes/patient.js#L198-L209`, `doctorProfile.js#L147-L152` | `PUT` coerces omitted booleans/numbers to `false`/`0` (`parseFloat(x) \|\| 0`). | Partial updates silently wipe existing patient/doctor numeric & boolean data. |
| **NS-02** | **High** | `server/routes/billing.js#L81` | `PATCH /api/billing/:id` omits `runValidators: true` and passes raw `req.body`. | `status` can be set to `null` or invalid strings; `amount` can become `NaN` or `0`. |
| **NS-03** | **Medium** | `server/routes/patient.js#L59-L68`, `doctorProfile.js#L68-L73` | `JSON.parse(field \|\| "[]")` without `try/catch`. | Empty/invalid non-JSON strings crash the request handler with unhandled `SyntaxError`. |
| **NS-04** | **Medium** | `server/routes/auth.js#L14,L35`, `doctor.js#L17,L45` | `email` is not trimmed/lowercased before DB lookup/save (unlike `rateLimiter.js#L27`). | `"User@mail.com "` and `"user@mail.com"` are treated as distinct accounts. |
| **NS-05** | **Medium** | `server/routes/order.js#L94`, `Checkout.js#L425` | Falsy `userId` silently falls back to hardcoded `'651abcd1234abcd1234abcd1'`. | Guest/broken-session orders all attach to one phantom user ID. |
| **NS-06** | **Low** | `server/routes/billing.js#L12` | `if (!amount)` rejects valid `0` amount. | Zero-rupee/free service bills cannot be created. |

## 10. Recommended Fixes (Not Implemented)

- **Confirmed Bugs:**
  1. Only update fields in `PUT /api/patients/:id` and `PUT /api/doctors/:id` when `field !== undefined` (avoid overwriting omitted fields with `false`/`0`).
  2. Add `{ runValidators: true }` and an explicit field allowlist to `PATCH /api/billing/:id`; validate `Number.isFinite(amount)`.
  3. Wrap `JSON.parse` in `try/catch` returning HTTP 400.
  4. Normalize `email` (`trim().toLowerCase()`) consistently in `auth.js` and `doctor.js`.
- **Potential Risks:**
  1. Remove hardcoded fallback `userId` in `order.js` and `Checkout.js`.
  2. Replace `if (!amount)` with `amount === undefined || amount === null || !Number.isFinite(Number(amount))`.

## 11. Regression Test Checklist

- [ ] `null` input on required string/number/date fields (`User`, `Bill`, `Order`, `Patient`).
- [ ] `""` (empty string) on `email`, `bloodType`, `location`, and JSON-stringified array fields.
- [ ] `"   "` (whitespace-only) on `email` signup/login and `blood/inventory?location=   `.
- [ ] Omitted fields in `PUT /api/patients/:id` and `PUT /api/doctors/:id` preserve existing DB values.
- [ ] Explicit `null` in `PATCH /api/billing/:id` rejected for required enum fields.
- [ ] `0` and `false` values preserved accurately (`amount: 0`, `surgeries: false`).
- [ ] Unique index behavior when optional unique fields are `null`/missing (`Accident.trackingToken`).
- [ ] Frontend `localStorage.user === null` handling in `Checkout.js`.

## 12. Safe Implementation Guidelines

1. Never use `|| fallback` for numbers (`0`) or booleans (`false`); use `??` or explicit `!== undefined && !== null` checks.
2. Always normalize string identifiers (`email`) with `.trim().toLowerCase()` at the API boundary.
3. Always pass `{ runValidators: true }` on Mongoose `findByIdAndUpdate`.
4. Never coerce omitted fields in `PUT`/`PATCH` handlers to default values.

## 13. Unknowns & Limitations

- Live MongoDB index state in production/dev instances was not queried (read-only static audit).
- `server/.env` and `frontend/.env` were not inspected for runtime config values.
- No automated unit/integration tests currently exist in `tests/` (`tests/*/README.md` only).

## 14. Final Audit Summary

- **Inspected Models:** 11 Mongoose schemas (`User`, `Doctor`, `DoctorProfile`, `Patient`, `Order`, `Bill`, `Blood`, `BloodRequest`, `BloodTest`, `Ambulance`, `AmbulanceBooking`, `Accident`, `Medicine` — 13 total inspected).
- **Inspected Route Files:** All 13 backend route modules in `server/routes/`.
- **Confirmed Issues:** 6 (`NS-01` through `NS-06`).
- **Assessment:** NULL/empty/omitted semantics are inconsistent across layers, with partial-update data loss (`NS-01`) and unvalidated `PATCH` (`NS-02`) as the highest-risk defects.
