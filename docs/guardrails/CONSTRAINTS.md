# CONSTRAINTS.md

Strict boundaries that any AI coding agent or developer must never violate without explicit human approval.

## 1. Untouchable Paths & Naming

- **`server/` directory name:** Never rename `server/` to `backend/` (breaks `docker/Dockerfile.server`, `pm2/ecosystem.config.js`, and `security/` relative imports; see `DECISIONS.md` `DEC-002`).
- **`pnpm-lock.yaml` & `pnpm-workspace.yaml`:** Never run package upgrades or alter workspace settings without approval (breaks `--frozen-lockfile` Docker builds).
- **`DECISIONS.md`, `NULL-SEMANTICS.md`, `COLD-PATHS.md`:** Do not overwrite or delete historical entries.
- **`docs/03-change-scope.md`:** Treat declared change scope as a hard boundary; never make "while I'm here" refactors.

## 2. Hard Operational Rules

- **Proposal First:** Present an explicit proposal and wait for human approval before modifying any code.
- **No `git` Commands:** Never execute `git` commands without explicit user permission.
- **No Secret Exposure:** Never read, print, or commit values from `server/.env` or `.env.production`.
- **No Unapproved Dependencies:** Do not install new npm/pnpm packages without checking `DEPENDENCIES.md` and getting approval.
- **Language Rule:** Keep all repository files and documentation in English.

## 3. Protected Security & State Logic

- Do not remove `isAdmin` or session auth checks on `admin.js`, `order.js`, `billing.js`, `patient.js`, `doctorProfile.js`, `medicine.js`, `blood.js`, `ambulance.js`.
- Do not reintroduce client-trusted `totalAmount` or `DEMO_` / `pi_TEST_MODE_BYPASS` fallbacks in `Checkout.js`.
- Do not remove `rateLimiter.js` limiters or `passOnStoreError: false`.
