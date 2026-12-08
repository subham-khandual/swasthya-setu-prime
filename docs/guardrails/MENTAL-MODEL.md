# MENTAL-MODEL.md

Plain-English explanation of how **Swasthya Setu** works end-to-end.

## 1. What the App Does

Swasthya Setu is a healthcare platform connecting citizens, doctors, pharmacies, blood banks, diagnostic labs, and emergency ambulance services.

## 2. How the Pieces Fit Together

1. **Frontend (`frontend/`):** A React single-page app. Users browse the Claymorphism landing page (`PublicLandingPage.jsx`), sign in via Firebase or email/password, book doctors, order medicines via Stripe (`Checkout.js`), request/donate blood, book ambulances, and view EHR/test reports.
2. **Backend (`server/`):** An Express API on port `2001` backed by MongoDB. It manages HTTP-only session cookies (`express-session`), enforces role/ownership checks (`isAdmin`, doctor/user sessions), validates Stripe payments, atomically updates medicine/blood/ambulance inventory, and runs a 10-second `setInterval` worker that completes due `BloodTest` reports.
3. **Security Layer (`security/`):** Shared middleware loaded by `server/app.js` for Helmet CSP headers, CORS allowlist, Origin/Referer CSRF protection, and Redis-backed rate limiting (`express-rate-limit`).
4. **Deployment (`docker/`, `nginx/`, `pm2/`):** In Docker, Nginx (port `80`) serves the built React app and proxies `/api/` and `/uploads/` to the single Node server container, which connects to MongoDB and Redis on the internal Docker network.
