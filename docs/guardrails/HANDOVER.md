# HANDOVER.md

Living context summary so any new AI session can resume seamlessly.

## 1. Completed Audits & Documentation

- **Audit Prompts Saved (`docs/`):** `01` Rate-Limit Audit, `02` Implicit State Machine Audit, `03` Change-Scope Guard, `04` Security Docs Prompt, `05` Null Semantics Audit, `06` Decisions Prompt, `07` Cold Paths Prompt, `08` Deployment Overlap Audit.
- **Generated Root Docs:** `NULL-SEMANTICS.md`, `DECISIONS.md`, `COLD-PATHS.md`.
- **Generated Guardrails:** `docs/guardrails/*`.

## 2. Completed Code Changes

- **Phase 2, Batch 1 (Auth & Rate Limits):**
  - `security/rateLimiter.js`: `authIpRateLimiter` (300/1m), `authAccountRateLimiter` (10/15m), `authEmailRateLimiter` (15/15m), `authSignupRateLimiter` (20/15m), `authWriteRateLimiter` (30/15m), `passOnStoreError: false`, and `../server` package resolution fallback.
  - `security/helmet.js`: `../server` package resolution fallback for `helmet`.
  - `server/app.js`: `TRUST_PROXY` support, route-specific limiters.
  - `server/routes/auth.js` & `doctor.js`: Email normalization, generic signup conflict messages, `req.session.save()` in `update-role`, and `POST /api/auth/logout`.
- **Phase 2, Batch 2 (Payments, Orders & Billing):**
  - `security/rateLimiter.js` & `app.js`: `paymentRateLimiter` (100/3m) on `/api/orders` and `/api/billing`.
  - `server/routes/order.js`: Auth/IDOR checks, integer quantity validation, Stripe `PaymentIntent` verification + replay protection (`409`), atomic stock decrement + rollback, state transition guard.
  - `server/routes/billing.js`: Staff/admin/session auth, `amount >= 0`, `PATCH` allowlist + `runValidators: true` + transition guard.
  - `frontend/src/components/Medicines/Checkout.js`: `{ withCredentials: true }`, removed fake test-bypass and `DEMO_` order fallbacks.
- **Phase 2, Batch 3 (Admin, EHR, Blood, Ambulance & Worker):**
  - `admin.js`, `patient.js`, `doctorProfile.js`, `medicine.js`, `blood.js`, `ambulance.js`, `server.js` hardened with auth, `uploadRateLimiter`/`emergencyRateLimiter`, atomic updates + rollbacks, partial `PUT` fixes, and `SIGTERM`/`SIGINT` graceful shutdown.
- **Dev Tooling & Landing UI:**
  - `package.json`: Added `"dev"` and `"start"` scripts running `server` and `client` in parallel.
  - `PublicLandingPage.jsx` & `LandingPage.css`: Implemented `.clay-v5` 4-color Claymorphism UI with 2 middle sections (`Platform Impact` and `One-App Experience`).

## 3. Current Pending Items

- Docker/Nginx hardening (`uploads/` persistent volume, container healthchecks, Redis persistence, `/uploads/` auth & rate limit).
- Automated unit/integration tests in `tests/`.
