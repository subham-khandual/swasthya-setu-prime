# DEPENDENCIES.md

Approved workspace dependencies to prevent unnecessary package bloat.
Install new packages only after explicit user approval.

## Root (`package.json`)

- `pnpm@12.16.1` (`packageManager`)

## Backend (`server/package.json`)

- **Core:** `express`, `mongoose`, `dotenv`, `cors`, `nodemon`
- **Security & Sessions:** `helmet`, `express-rate-limit`, `rate-limit-redis`, `express-session`, `connect-redis`, `redis`, `bcryptjs`
- **Payments & HTTP:** `stripe`, `axios`, `body-parser`
- **Uploads & PDF:** `multer`, `pdfkit`, `jspdf`, `jspdf-autotable`, `qrcode`
- **Realtime (currently unused):** `socket.io`, `ws`

## Frontend (`frontend/package.json`)

- **Core:** `react`, `react-dom`, `react-router-dom`, `react-scripts`
- **UI & Animation:** `bootstrap`, `react-bootstrap`, `@chakra-ui/react`, `@emotion/react`, `framer-motion`, `gsap`, `lenis`, `lottie-react`, `lucide-react`, `react-icons`, `swiper`, `embla-carousel-react`, `react-toastify`, `react-select`, `three`, `react-tsparticles`
- **Auth & Payments:** `firebase`, `@stripe/react-stripe-js`, `@stripe/stripe-js`
- **Maps, Charts, PDF, AI & OCR:** `leaflet`, `react-leaflet`, `leaflet-control-geocoder`, `leaflet-routing-machine`, `leaflet.markercluster`, `react-leaflet-markercluster`, `mapbox-gl`, `chart.js`, `react-chartjs-2`, `html2pdf.js`, `jspdf`, `jspdf-autotable`, `pdfjs-dist`, `qrcode.react`, `jsbarcode`, `@google/generative-ai`, `tesseract.js`, `axios`, `bcryptjs`, `date-fns`, `js-cookie`

## Mobile (`mobile/package.json`)

- `expo`, `react`, `react-dom`, `react-native`, `react-native-web`, `react-native-webview`, `react-native-safe-area-context`, `expo-linear-gradient`, `expo-status-bar`, `@react-native-async-storage/async-storage`, `@expo/metro-runtime`
