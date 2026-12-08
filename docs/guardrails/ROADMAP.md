# ROADMAP.md

Scoped, atomic tasks so each prompt targets one clear objective.

## Completed Phases

- [x] **Phase 1 — Audits & Architecture Docs:** Rate-Limit Audit, Implicit State Machine Audit, Deployment Overlap Audit, `NULL-SEMANTICS.md`, `DECISIONS.md`, `COLD-PATHS.md`, `/brain/security/*`.
- [x] **Phase 2, Batch 1 — Auth, Rate-Limit & Proxy:** Email-only limiter, signup limiter, `TRUST_PROXY`, email normalization, `/api/auth/logout`, `req.session.save()`.
- [x] **Phase 2, Batch 2 — Order, Payment & Billing Integrity:** `paymentRateLimiter` (100/3m), Stripe `PaymentIntent` verification + replay guard, atomic stock + rollback, `Checkout.js` credentials + bypass removal.
- [x] **Phase 2, Batch 3 — Admin, EHR, Blood, Ambulance & Worker:** `isAdmin`/session auth, `uploadRateLimiter`/`emergencyRateLimiter`, atomic blood/ambulance/worker updates, `SIGTERM`/`SIGINT` graceful shutdown.
- [x] **Landing UI & Dev Scripts:** Root `pnpm dev`/`pnpm start` + `.clay-v5` 4-color Claymorphism landing page with 2 middle sections.

## Upcoming Atomic Tasks (Pending Approval)

1. **Docker & Nginx Hardening:** Persistent volume for `server/uploads/`, container healthchecks, `/uploads/` auth & rate limit, Redis AOF persistence.
2. **Remaining Routes Hardening:** Auth, transition guards, and input validation on `accident.js`, `notification.js`, `bloodTest.js`.
3. **Secrets & Gitignore Cleanup:** Remove hardcoded Firebase API key fallback in `auth.js`, remove `!.env.production` in `.gitignore`, verify `.dockerignore`.
4. **Unused Files Cleanup:** Review and remove confirmed unused files (`multerConfig.js`, `SuuSri.jsx`, `SymptomChecker.jsx`, old `server/scripts/`).
5. **Automated Test Suite:** Populate `tests/unit/` and `tests/integration/` for auth, orders, billing, blood, and ambulance flows.
