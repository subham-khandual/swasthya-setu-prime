# MODELS.md

Tracks which subsystems and Mongoose models exist and what was modified in this session.

## 1. AI Session / Subsystem Attribution

- **Current Session Model:** Gemini 4 Hydrogen (Medium)
  - **Audits & Docs:** Rate-Limit Audit, Implicit State Machine Audit, Deployment Overlap Audit, `NULL-SEMANTICS.md`, `DECISIONS.md`, `COLD-PATHS.md`, `/brain/security/*`, `docs/guardrails/*`.
  - **Security & Reliability Fixes:** `security/rateLimiter.js`, `security/helmet.js`, `server/app.js`, `server/server.js`, `server/routes/{auth,doctor,order,billing,admin,patient,doctorProfile,medicine,blood,ambulance}.js`, `frontend/src/components/Medicines/Checkout.js`.
  - **UI & Tooling:** `PublicLandingPage.jsx`, `LandingPage.css`, root `package.json`.

## 2. Database Models Inventory (`server/models/`)

| Model | Collection | Key Stateful / Sensitive Fields |
| :--- | :--- | :--- |
| `User` | `users` | `email` (unique), `password` (bcrypt), `userType` (`donor`/`recipient`/`other`/`admin`) |
| `Doctor` | `doctors` | `email` (unique), `contact` (unique), `password` (bcrypt) |
| `DoctorProfile` | `doctorprofiles` | `email` (unique), `bankDetails`, `upiId`, upload paths |
| `Patient` | `patients` | EHR arrays, boolean flags, numeric vitals, upload paths |
| `Medicine` | `medicines` | `_id` (String), `price` (`min: 0`), `stock` (`min: 0`) |
| `Order` | `orders` | `status` (`Pending`, `Processing`, `Paid`, `Shipped`, `Delivered`, `Cancelled`), `paymentIntentId` |
| `Bill` | `bills` | `status` (`Pending`, `Paid`, `Failed`, `Cancelled`), `amount` |
| `Blood` | `bloods` | `type` (`Donate`, `Request`, `RequestCheck`), `bloodType`, `quantity` |
| `BloodRequest` | `bloodrequests` | `status` (`Pending`, `PartiallyFulfilled`, `Fulfilled`, `Accessed`, `Completed`, `Approved`, `Not Available`) |
| `BloodTest` | `bloodtests` | `status` (`Pending`, `Completed`), `reportReadyAt`, `reportData` |
| `Ambulance` | `ambulances` | `number` (unique), `type`, `status` (`Available`, `En Route`, `Busy`) |
| `AmbulanceBooking` | `ambulancebookings` | `status` (`Pending`, `Dispatched`, `Near You`, `Reached`, `Completed`, `Cancelled`), `trackingToken` (unique) |
| `Accident` | `accidents` | `status` (`Pending`, `Assigning`, `Ambulance Enroute`, `Near You`, `Reached`, `Completed`), `trackingToken` (unique) |
| `Notification` | `notifications` | `recipient`, `type`, `isRead` |
| `CallLog` | `calllogs` | `bookingId`, `userId`, `driverPhone` |
