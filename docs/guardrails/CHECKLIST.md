# CHECKLIST.md

Verification steps to run before approving or shipping any change.

## 1. Scope & Safety

- [ ] Only files inside the approved `03-change-scope.md` list were modified.
- [ ] No secrets, tokens, or `.env` values were exposed or committed.
- [ ] No unintended changes to `package.json`, `pnpm-lock.yaml`, or unrelated components.

## 2. Backend Verification

- [ ] `node --check` passes on every modified `.js` file in `server/` and `security/`.
- [ ] `node -e "require('./server/app')"` loads cleanly from `server/` without `MODULE_NOT_FOUND` or `NODE_PATH` hacks.
- [ ] Protected routes enforce session/`isAdmin`/ownership checks (`401`/`403` when unauthenticated or unauthorized).
- [ ] Mongoose updates use `{ runValidators: true }` and explicit field allowlists.
- [ ] Rate limiters are mounted before `multer` on upload endpoints.

## 3. Frontend Verification

- [ ] Production build passes (`node .\node_modules\react-scripts\scripts\build.js` in `frontend/`).
- [ ] Authenticated API calls include `withCredentials: true` (Axios) or `credentials: 'include'` (Fetch).
- [ ] `PublicLandingPage` images have clean `aspect-ratio` / `object-fit: cover` and `fetchPriority="high"` only on hero LCP image.
- [ ] `prefers-reduced-motion: reduce` is respected.
