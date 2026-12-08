# ENV.template.md

Plain-English guide to every environment variable used by **Swasthya Setu**.
*(Never commit real secret values to Git or documentation.)*

## Backend (`server/.env` or Docker environment)

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `PORT` | Optional (default `2001`) | Port the Express server listens on. |
| `NODE_ENV` | Recommended (`development` / `production`) | In `production`, enforces `SESSION_SECRET`, `REDIS_URL`, `FRONTEND_URL`, `trust proxy`, secure cookies, and Redis session store. |
| `MONGODB_URI` | **Required** | MongoDB connection string (`server/config/db.js`). |
| `SESSION_SECRET` | **Required in production** (>= 32 chars) | Secret key used to sign `express-session` cookies (`server/app.js`). |
| `REDIS_URL` | **Required in production** | Redis connection URI for `connect-redis` sessions and `rate-limit-redis` counters (`server/config/redis.js`). |
| `FRONTEND_URL` | **Required in production** | Comma-separated allowed browser origin(s) for CORS and CSRF checks (`server/app.js`). |
| `TRUST_PROXY` | Optional (`1` / `true`) | Enables Express `trust proxy` even in non-production when running behind Nginx. |
| `STRIPE_SECRET_KEY` | Required for Stripe checkout | Server-side Stripe API secret key (`server/routes/order.js`). |
| `FIREBASE_API_KEY` | Recommended | Firebase Web/Identity Toolkit API key used by `POST /api/auth/google-sync` (`server/routes/auth.js`). |

## Docker Compose (`.env` at repo root)

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `REDIS_PASSWORD` | **Required** | Password for the `redis:8-alpine` container and `REDIS_URL`. |
| `HTTP_PORT` | Optional (default `80`) | Host port mapped to the Nginx frontend container. |

## Frontend (`frontend/.env`)

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `REACT_APP_API_BASE_URL` | Optional | Overrides backend API base URL (`frontend/src/apiConfig.js`). |
