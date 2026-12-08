# DIFFS.md

Audit trail of approved changes made in this workspace session (pre-commit).

| Group | Files Modified | Summary of Approved Changes | Verification |
| :--- | :--- | :--- | :--- |
| **Docs & Audits** | `docs/01-*` to `docs/08-*`, `NULL-SEMANTICS.md`, `DECISIONS.md`, `COLD-PATHS.md`, `docs/guardrails/*` | Saved all 8 audit/scope prompts and generated project documentation. | Verified file creation & references. |
| **Batch 1 (Auth & Rate Limits)** | `security/rateLimiter.js`, `security/helmet.js`, `server/app.js`, `server/routes/auth.js`, `server/routes/doctor.js` | Added email-only/signup/write rate limiters, `../server` module resolution, `TRUST_PROXY`, email normalization, `req.session.save()`, `/api/auth/logout`. | `node --check` + `require('./app')` passed. |
| **Batch 2 (Orders & Billing)** | `security/rateLimiter.js`, `server/app.js`, `server/routes/order.js`, `server/routes/billing.js`, `frontend/src/components/Medicines/Checkout.js` | Set login IP limit 300/1m and payment limit 100/3m; added auth/IDOR checks, Stripe verify + replay guard, atomic stock + rollback, billing allowlist + `runValidators`, `Checkout.js` `withCredentials` + bypass removal. | `node --check` + `react-scripts` build passed. |
| **Batch 3 (Admin, EHR, Blood, Ambulance, Worker)** | `security/rateLimiter.js`, `server/app.js`, `server/server.js`, `admin.js`, `patient.js`, `doctorProfile.js`, `medicine.js`, `blood.js`, `ambulance.js` | Added `uploadRateLimiter` & `emergencyRateLimiter`, `isAdmin`/session auth, atomic blood/ambulance/worker updates + rollbacks, partial `PUT` fixes, `SIGTERM`/`SIGINT` shutdown. | `node --check` + module load passed. |
| **Dev Scripts** | `package.json`, `pnpm-workspace.yaml` | Added `"dev"` and `"start"` scripts running `server` and `client` in parallel. | `pnpm dev` verified (`server` 2001 + `client` 3000). |
| **Claymorphism Landing UI** | `frontend/src/components/Screens/PublicLandingPage.jsx`, `frontend/src/components/Screens/LandingPage.css` | Implemented `.clay-v5` 4-color Claymorphism layout matching reference mockup + 2 middle sections (`Platform Impact` & `One-App Experience`). | `react-scripts` build passed. |
