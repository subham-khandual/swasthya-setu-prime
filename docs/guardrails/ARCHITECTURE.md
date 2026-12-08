# ARCHITECTURE.md

High-level map of **Swasthya Setu** based on actual repository files.

## 1. Tech Stack

- **Monorepo:** `pnpm` workspace (`packageManager: pnpm@12.16.1`) with `frontend/`, `server/`, `mobile/`, and shared `security/`.
- **Frontend (`frontend/`):** React 18 (Create React App / `react-scripts@5.0.1`), React Router v6, Axios, Firebase Auth SDK, Stripe Elements, Framer Motion, GSAP, Lenis, Swiper, Lucide Icons.
- **Backend (`server/`):** Node.js 22, Express 4 (`server/app.js`, `server/server.js`), Mongoose 8 (`server/models/`), `express-session`, `connect-redis`, `multer`, `stripe`, `bcryptjs`.
- **Database & Cache:** MongoDB 8 (`MONGODB_URI`), Redis 8 (`REDIS_URL` for sessions & rate-limit counters in production).
- **Reverse Proxy & Infra:** Nginx 1.27 (`nginx/nginx.conf`), Docker Compose (`docker/docker-compose.yml`), PM2 fork mode (`pm2/ecosystem.config.js`).

## 2. Directory Structure

```text
swasthyasetu/
├── frontend/          # React SPA (src/components/, src/context/, src/assets/)
├── server/            # Express API (app.js, server.js, config/, middleware/, models/, routes/, utils/)
├── security/          # Shared helmet.js, cors.js, csrf.js, rateLimiter.js
├── mobile/            # Expo React Native wrapper
├── docker/            # Dockerfile.frontend, Dockerfile.server, docker-compose.yml
├── nginx/             # nginx.conf (port 80 SPA + /api/ + /uploads/ proxy)
├── pm2/               # ecosystem.config.js (single-instance fork)
├── k6/                # load-test.js, spike-test.js, stress-test.js
└── docs/              # Audit prompts and guardrails/
```

## 3. Database Models (`server/models/`)

- **Auth & Profiles:** `User`, `Doctor`, `DoctorProfile`, `Patient`
- **Pharmacy & Billing:** `Medicine`, `Order`, `Bill`
- **Blood Bank:** `Blood`, `BloodRequest`, `BloodTest`
- **Emergency & Logs:** `Ambulance`, `AmbulanceBooking`, `Accident`, `CallLog`, `Notification`

## 4. API Route Modules (`server/app.js`)

`/api/auth`, `/api/doctor`, `/api/blood`, `/api/accident`, `/api/admin`, `/api/medicines`, `/api/orders`, `/api/billing`, `/api/notifications`, `/api/ambulance`, `/api/blood-tests`, plus `/api/patients` and `/api/doctors` mounted on `/api`.
