# Swasthya Setu

**Swasthya Setu** is a comprehensive healthcare application designed to bridge the gap between medical services and people, ensuring everyone has access to reliable health information and services at their fingertips.

## Features

- **Blood Donation**: Find nearby blood donation centers, track donations, and receive blood on time.
- **Consultation with Experts**: Connect with doctors and healthcare providers online for consultations.
- **Sayraa Healthcare Chatbot**: An advanced AI-powered assistant providing rapid first aid guidance and instant medical consultations.
- **AI Doctor Assistance**: Use AI-powered tools to get medical advice based on symptoms or conditions.
- **Medicine Shop**: Browse a range of medicines and order them conveniently from online pharmacies.

## Tech Stack

- Frontend: React
- Backend: Node.js, Express
- Database: MongoDB / Firebase 
- AI Features: Integration with AI-based Gemini APIs 

## Project Layout

- `frontend/`: React web application. Existing UI is organized in `src/components/` and `src/context/`.
- `server/`: Express API, MongoDB models, routes, middleware, and utilities.
- `mobile/`: Expo mobile application.
- `security/`: Shared API headers, CORS options, and authentication rate limiting.
- `docker/`: Frontend and API container definitions plus the local Compose stack.
- `nginx/`: Frontend hosting, SPA routing, and API/upload proxy rules.
- `pm2/`: PM2 process configuration for the API.
- `k6/`: API load test script.
- `tests/`: Suggested unit, integration, and end-to-end test locations.

The current API folder is named `server/`; deployment configs use that existing path.

### Run with Docker Compose

Set `SESSION_SECRET` in the environment to a long random value, then run from the repository root:

```bash
docker compose -f docker/docker-compose.yml up --build
```

The web app is served on port 80 by default. Set `HTTP_PORT` to change it and set `FRONTEND_URL` to the matching origin. The example environment uses development mode for local HTTP. For production, set `NODE_ENV=production`, use HTTPS termination, and set `FRONTEND_URL` to the HTTPS frontend origin. MongoDB uses a named Docker volume. Nginx applies request limits to API traffic, and the API applies shared Redis-backed limits to authentication routes.

To run the API with PM2 from the repository root after installing PM2, use:

```bash
pm2 start pm2/ecosystem.config.js --env production
```

Run the basic load check against a running API with:

```bash
k6 run k6/load-test.js
```

The higher-load scenarios are available as `k6/stress-test.js` and `k6/spike-test.js`. Run them only against an environment where load testing is allowed.

## Installation

Requirements: Node.js 22 or later and Corepack.

Enable Corepack and install the full pnpm workspace from the repository root:

```bash
corepack enable
pnpm install --frozen-lockfile
```

Set `MONGODB_URI`, `PORT=2001`, and `FRONTEND_URL=http://localhost:3000` in `server/.env` for local development. Set `REACT_APP_API_BASE_URL=http://localhost:2001` in `frontend/.env` if the API uses a different local address.

Start the web app and API in separate terminals from the repository root:

```bash
pnpm dev:frontend
pnpm dev:server
```

Start the Expo app with:

```bash
pnpm --filter mobile start
```

For Docker Compose, copy `.env.example` to `.env`, set strong random values for `SESSION_SECRET` and `REDIS_PASSWORD`, and set `FRONTEND_URL`, then run:

```bash
docker compose -f docker/docker-compose.yml up --build
```

Use HTTPS termination and an upstream CDN/WAF in production. Nginx request limits help with application-level floods, but do not absorb volumetric DDoS traffic on their own. The current Compose stack has one API instance, so API load balancing across replicas is not enabled yet.
## Contributing

If you'd like to contribute to this project, feel free to open an issue or submit a pull request. Your contributions are highly appreciated!

## License

This project is licensed under the MIT License - see the (https://sayraa-health-care-ai-assistant.vercel.app)(SAYRAA) file for details.

### Key Sections Breakdown:
1. **Frontend Setup**: Install dependencies for the React app inside the `frontend/` folder.
2. **Server Setup**: Install dependencies for the backend server inside the `server/` folder.
3. **Mobile Setup**: Install dependencies and run the Expo development server inside the `mobile/` folder.
4. **Environment Variables**: Ensure environment variables are set both for frontend and backend in `.env` files.
5. **Running the Project**: Instructions to run the frontend, backend, and mobile applications.
