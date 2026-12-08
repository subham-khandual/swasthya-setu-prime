# CLAUDE.md / AGENTS.md (Root Instructions)

Project-wide conventions and guardrails for AI coding agents working in `d:\swasthyasetu`.

## 1. Workflow Rules

1. **Proposal First:** Always present a clear, minimal proposal (with exact file scope per `docs/03-change-scope.md`) before modifying any files.
2. **Wait for Approval:** Do not edit code until the user explicitly approves.
3. **Never Run `git` Without Permission:** Do not execute `git` commands unless explicitly authorized.
4. **Read Before Editing:** Inspect exact target files and read `DECISIONS.md` and `CONSTRAINTS.md` before changing architecture or shared modules.

## 2. Tech & Command Conventions

- **Package Manager:** `pnpm` (`corepack enable` / `pnpm@12.16.1`).
- **Start Both Server & Frontend:** `pnpm dev` or `pnpm start` from repo root `d:\swasthyasetu`.
- **Start Individually:** `pnpm dev:server` (port `2001`), `pnpm dev:frontend` (port `3000`), `pnpm dev:mobile`.
- **Frontend Build Check:** `node .\node_modules\react-scripts\scripts\build.js` inside `frontend/`.
- **Backend Syntax Check:** `node --check <file>` on modified `.js` files.

## 3. Code & UI Standards

- **Backend:** Validate inputs explicitly (never trust client `totalAmount`, `userId`, or raw `req.body` in `findByIdAndUpdate`), pass `{ runValidators: true }` on Mongoose updates, and enforce session/`isAdmin` auth + rate limits.
- **Frontend Landing UI (`PublicLandingPage.jsx` + `LandingPage.css`):** Uses `.clay-v5` 4-color Claymorphism palette (`Light Blue #0f5ed7/#cfe3ff`, `Light Green #088565/#c8f2df`, `Purple #6230e8/#e0d2ff`, `Orange #df6508/#ffe0bd`) with `4:3` framed images and `prefers-reduced-motion` support.
- **Repo Language:** All code, comments, and markdown docs in the repository must be in clean English.
