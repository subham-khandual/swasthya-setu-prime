# Architecture & Project Decisions (`DECISIONS.md`)

## Purpose

This file records important architectural, technical, security, data, API, infrastructure, and business-logic decisions in **Swasthya Setu** so future developers and AI agents preserve intentional constraints instead of guessing or silently undoing them.

## Rules for Future AI Agents

- Read this file before making architecture-level changes.
- Treat `CONFIRMED` decisions as intentional constraints.
- Do not contradict a `CONFIRMED` decision without explicit human approval.
- Do not silently replace an existing decision.
- If a proposed change conflicts with a decision, identify the conflict first.
- If a decision is unclear or outdated, ask for clarification before changing architecture.
- Never infer a new architecture solely because an existing implementation appears unusual.

## Decision Index

| ID | Decision | Status | Area |
| :--- | :--- | :--- | :--- |
| DEC-001 | pnpm Monorepo Workspace (`frontend`, `server`, `mobile`) | CONFIRMED | Architecture |
| DEC-002 | Express Backend Lives in `server/` (Not `backend/`) | CONFIRMED | Infrastructure |
| DEC-003 | MongoDB + Mongoose 8 as Primary Database | CONFIRMED | Database |
| DEC-004 | Dual Auth: Firebase Client Auth + Express Session (`connect-redis`) | CONFIRMED | Authentication |
| DEC-005 | Redis Required in Production for Sessions & Rate Limiting | CONFIRMED | Infrastructure / Security |
| DEC-006 | Origin/Referer + `Sec-Fetch-Site` CSRF Guard (Native Client Friendly) | CONFIRMED | Security |
| DEC-007 | Nginx Reverse Proxy on Port 80 (`20r/s` API Rate Limit) | CONFIRMED | Infrastructure |
| DEC-008 | Single-Instance PM2 Fork Mode (`instances: 1`) | INFERRED — NOT CONFIRMED | Operations |
| DEC-009 | Guest Access Allowed for Blood Donation & Emergency Ambulance Booking | CONFLICTING | Business Logic / Security |
| DEC-010 | Synchronous In-Process `setInterval` Worker for Blood Test Reports | INFERRED — NOT CONFIRMED | Backend |

---

## Decisions

### DEC-001 — pnpm Monorepo Workspace (`frontend`, `server`, `mobile`)
- **Status:** CONFIRMED
- **Area:** Architecture
- **Decision:** Use `pnpm` workspaces (`packageManager: pnpm@12.16.1`) with separate `frontend/`, `server/`, and `mobile/` packages, plus root `security/` module.
- **Why:** Shared lockfile (`pnpm-lock.yaml`) and filtered Docker builds (`pnpm install --filter server --prod --frozen-lockfile`).
- **Problem Solved:** Deterministic dependency resolution across web, API, and mobile apps.
- **Alternatives Considered:** Separate independent repos or npm/yarn. (Reason for rejection: UNKNOWN).
- **Constraints:** `package.json` and `pnpm-lock.yaml` must stay in sync for Docker `--frozen-lockfile` builds.
- **Impact:** `Dockerfile.server`, `Dockerfile.frontend`, `.github/workflows/security-scan.yml`.
- **Evidence:** `package.json`, `pnpm-workspace.yaml`, `docker/Dockerfile.server`, `docker/Dockerfile.frontend`.
- **Change Risk:** Changing package manager or workspace layout breaks Docker builds and CI security scans.

### DEC-002 — Express Backend Lives in `server/`
- **Status:** CONFIRMED
- **Area:** Infrastructure
- **Decision:** Keep the Express API directory named `server/` rather than renaming to `backend/`.
- **Why:** Deployment configs (`Dockerfile.server`, `pm2/ecosystem.config.js`, `nginx/nginx.conf`) depend on the `server/` path.
- **Problem Solved:** Avoids breaking container builds and process manager paths.
- **Impact:** `docker/Dockerfile.server`, `pm2/ecosystem.config.js`, `README.md` (L32).
- **Evidence:** `README.md#L32`: *"The current API folder is named `server/`; deployment configs use that existing path."*
- **Change Risk:** Renaming `server/` breaks Docker, PM2, and `security/rateLimiter.js` relative imports (`../server/config/redis`).

### DEC-003 — MongoDB + Mongoose 8 as Primary Database
- **Status:** CONFIRMED
- **Area:** Database
- **Decision:** Use MongoDB 8 with Mongoose 8 ODM (`server/models/*`) for all persistent application data.
- **Why:** Document model used for flexible EHR arrays (`Patient`), doctor profiles (`DoctorProfile`), blood inventory, orders, and bookings.
- **Evidence:** `server/config/db.js`, `docker/docker-compose.yml#L2-L11`, `server/package.json#L27`.
- **Change Risk:** Requires rewriting all 13 route modules and 14 Mongoose models.

### DEC-004 — Dual Auth: Firebase Client Auth + Express Session (`connect-redis`)
- **Status:** CONFIRMED
- **Area:** Authentication
- **Decision:** Frontend uses Firebase Auth (`frontend/src/firebase.js`, `AuthContext.js`), while backend maintains HTTP-only `express-session` cookies (`swasthya.sid` / `__Host-swasthya.sid` in prod) synced via `/api/auth/login` and `/api/auth/google-sync`.
- **Why:** Supports Google OAuth / Firebase password reset on the client while keeping server-side session state (`req.session.user`, `req.session.doctor`).
- **Constraints:** `SESSION_SECRET` (>= 32 chars) and `FRONTEND_URL` are mandatory in `NODE_ENV=production`.
- **Evidence:** `server/app.js#L48-L82`, `server/routes/auth.js#L32-L108`, `frontend/src/context/AuthContext.js`.
- **Change Risk:** Removing Express sessions breaks `req.session.user` / `req.session.doctor` checks; removing Firebase breaks client login/Google/password reset.

### DEC-005 — Redis Required in Production for Sessions & Rate Limiting
- **Status:** CONFIRMED
- **Area:** Infrastructure / Security
- **Decision:** Use Redis 8 (`REDIS_URL`) for `connect-redis` session storage and `rate-limit-redis` auth rate-limit counters in production.
- **Why:** Prevents in-memory session/rate-limit loss on restart and supports shared state.
- **Constraints:** `server/config/redis.js` throws at startup if `NODE_ENV === 'production'` and `REDIS_URL` is missing; Docker Redis runs with `--save "" --appendonly no` (ephemeral across Redis restarts).
- **Evidence:** `server/config/redis.js#L6-L8`, `server/app.js#L74-L80`, `security/rateLimiter.js#L5-L8`, `docker/docker-compose.yml#L16`.
- **Change Risk:** Removing Redis breaks production startup and reverts rate limits/sessions to process memory.

### DEC-006 — Origin/Referer + `Sec-Fetch-Site` CSRF Guard
- **Status:** CONFIRMED
- **Area:** Security
- **Decision:** Protect `/api` state-changing methods (`POST`, `PUT`, `PATCH`, `DELETE`) using `Sec-Fetch-Site` and `Origin`/`Referer` allowlist validation (`security/csrf.js`), allowing requests without `Origin`/`Referer` for native/mobile clients.
- **Why:** Supports both React web SPA and Expo mobile clients without synchronizer CSRF tokens.
- **Constraints:** Relies on `sameSite: 'lax'` session cookies (`server/app.js#L67`) and `FRONTEND_URL` allowlist (`server/app.js#L34-L45`).
- **Evidence:** `security/csrf.js#L1-L31`, `server/app.js#L84`.
- **Change Risk:** Blocking requests without `Origin`/`Referer` could break mobile/API clients.

### DEC-007 — Nginx Reverse Proxy on Port 80 (`20r/s` API Rate Limit)
- **Status:** CONFIRMED
- **Area:** Infrastructure
- **Decision:** Serve React static build via Nginx and proxy `/api/` and `/uploads/` to `server:2001`, with `20r/s` (`burst=30`) on `/api/` and `client_max_body_size 30m`.
- **Why:** Single-origin entry point for SPA + API, basic flood protection, and security headers.
- **Constraints:** `README.md` specifies external HTTPS termination and CDN/WAF must be placed in front of Nginx in production.
- **Evidence:** `nginx/nginx.conf`, `README.md#L42,L90`.
- **Change Risk:** Changing proxy paths breaks frontend `API_BASE_URL` routing.

### DEC-008 — Single-Instance PM2 Fork Mode (`instances: 1`)
- **Status:** INFERRED — NOT CONFIRMED
- **Area:** Operations
- **Decision:** Run `server/server.js` as a single `fork` instance in PM2 (`instances: 1`) and single `server` service in `docker-compose.yml`.
- **Why:** `README.md#L90` notes *"The current Compose stack has one API instance, so API load balancing across replicas is not enabled yet."* Also `server.js` runs an in-process `setInterval` worker and local disk `uploads/` storage.
- **Evidence:** `pm2/ecosystem.config.js#L7-L8`, `docker/docker-compose.yml#L25-L41`, `README.md#L90`.
- **Change Risk:** Scaling to `instances > 1` without moving `uploads/` to shared storage and locking the `BloodTest` `setInterval` worker will cause broken file downloads and duplicate test report generation.

### DEC-009 — Guest Access Allowed for Blood Donation & Emergency Ambulance Booking
- **Status:** CONFLICTING
- **Area:** Business Logic / Security
- **Decision A:** `blood.js#L92` explicitly states *"Guest donations allowed - removed authentication check"*, and `AmbulanceBooking.js#L4` notes *"Optional for guest bookings"*.
- **Decision B:** `blood.js#L100-L101` still reads `req.session.user.userName` and `req.session.user.userEmail` if `name` or `contact` is omitted, which crashes (`TypeError`) for unauthenticated guests! Meanwhile `admin.js`, `patient.js`, `doctorProfile.js`, `billing.js` import `isAdmin` or have `@access Private (Admin only)` comments without enforcing auth.
- **Evidence:** `server/routes/blood.js#L92,L100-L101`, `server/models/AmbulanceBooking.js#L4`, `server/routes/admin.js#L10,L33,L48`.
- **Action Required:** Human review to clarify which routes are intentionally guest-accessible vs strictly authenticated.

### DEC-010 — Synchronous In-Process `setInterval` Worker for Blood Test Reports
- **Status:** INFERRED — NOT CONFIRMED
- **Area:** Backend
- **Decision:** Process `Pending` `BloodTest` documents every 10 seconds inside `server/server.js#L43-L85` using `setInterval` and `Math.random()` simulated metrics.
- **Why:** Reason: UNKNOWN — original rationale was not found in the repository (likely demo/MVP simplicity without a separate queue).
- **Evidence:** `server/server.js#L41-L85`.
- **Change Risk:** Removing it stops `BloodTest` status from transitioning to `Completed`.

---

## Decision Dependency Analysis

- `DEC-002` (`server/` path) depends on `DEC-001` (pnpm workspace) and is referenced by `DEC-007` (Nginx proxy) and `DEC-008` (PM2).
- `DEC-004` (Express sessions) depends on `DEC-005` (Redis in production) and `DEC-006` (CSRF origin guard).
- `DEC-008` (single instance) is coupled to `DEC-010` (`setInterval` worker) and local `server/uploads/` storage.

## Change Protocol for Future Agents

1. Find the existing decision in `DECISIONS.md` and read its rationale and dependencies.
2. Identify affected components and compatibility/migration risks.
3. Ask for explicit human approval before changing architecture.
4. Only after approval, update the implementation and mark the old decision `SUPERSEDED` (never delete history).
