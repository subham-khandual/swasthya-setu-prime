# ROLLBACK.md

Safe revert recipes for developers to run manually if any change causes a regression.
*(Note: AI agents must never run `git` commands without explicit user permission.)*

## 1. Inspect Current Changes

```bash
git status
git diff --stat
```

## 2. Revert a Single File

```bash
git checkout -- path/to/file
```

Example (revert landing page UI):

```bash
git checkout -- frontend/src/components/Screens/PublicLandingPage.jsx frontend/src/components/Screens/LandingPage.css
```

## 3. Revert a Specific Batch

- **Batch 1 (Auth/RateLimiter):**
  ```bash
  git checkout -- security/rateLimiter.js server/app.js server/routes/auth.js server/routes/doctor.js
  ```
- **Batch 2 (Orders/Billing/Checkout):**
  ```bash
  git checkout -- server/routes/order.js server/routes/billing.js frontend/src/components/Medicines/Checkout.js
  ```
- **Batch 3 (Admin/EHR/Blood/Ambulance/Worker):**
  ```bash
  git checkout -- server/server.js server/routes/admin.js server/routes/patient.js server/routes/doctorProfile.js server/routes/medicine.js server/routes/blood.js server/routes/ambulance.js
  ```

## 4. Revert an Already-Committed Change

```bash
git log --oneline -n 10
git revert <commit-hash>
```

## 5. Clear Stale Frontend Build/HMR Cache

```powershell
Remove-Item -Recurse -Force d:\swasthyasetu\frontend\node_modules\.cache
```
