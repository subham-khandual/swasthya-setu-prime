# FLOW.md

End-to-end data, authentication, and state flows in **Swasthya Setu**.

## 1. Authentication Flow

```text
Browser (Firebase Auth SDK)
  ├── Email/Password Login ──► POST /api/auth/login (rate-limited: IP 300/m, IP+Email 10/15m, Email 15/15m)
  │                             └──► bcryptjs verify ──► regenerateSession('user') ──► Cookie (swasthya.sid)
  └── Google Sign-In ────────► POST /api/auth/google-sync (rate-limited: 20/15m)
                                └──► Google Identity Toolkit REST verify ──► Auto-create User if new ──► Session
```

- **Role Update:** `POST /api/auth/update-role` -> updates MongoDB `User.userType` -> `req.session.save()`.
- **Logout:** `POST /api/auth/logout` -> `req.session.destroy()` + clears session cookie.

## 2. Medicine Order & Stripe Checkout Flow

```text
Checkout.js (withCredentials: true)
  1. POST /api/orders/create-payment-intent (session auth + 100/3m limiter)
     └──► Server calculates totalAmount from Medicine DB ──► stripe.paymentIntents.create
  2. User completes Stripe Card UI ──► receives paymentIntentId
  3. POST /api/orders (session auth)
     ├──► Check replay (Order.findOne({ paymentIntentId })) -> 409 if reused
     ├──► stripe.paymentIntents.retrieve -> verify status === 'succeeded', currency === 'inr', amount match
     ├──► Atomic Medicine.findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })
     └──► Save Order (rollback stock if any step fails)
```

## 3. Blood Allocation Flow

```text
POST /api/blood/request-blood
  ├──► Check compatible donor types (RBC map in blood.js)
  ├──► If sufficient units: atomic Blood.findOneAndUpdate({ quantity: { $gte: take } })
  │     └──► Full rollback if remaining > 0; delete depleted docs only after full success
  └──► Save BloodRequest ('Approved' or 'Not Available')
```

## 4. Ambulance Dispatch Flow

```text
POST /api/ambulance/book
  └──► Atomic Ambulance.findOneAndUpdate({ status: 'Available' }, { $set: { status: 'En Route' } })
        └──► Create AmbulanceBooking ('Dispatched', trackingToken)
              └──► Rollback ambulance to 'Available' if booking save fails
```

## 5. Blood Test Background Worker (`server/server.js`)

- Every 10s (`setInterval`), queries `BloodTest` where `status: 'Pending'` and `reportReadyAt <= now`, and atomically updates via `findOneAndUpdate({ _id, status: 'Pending' }, { $set: { reportData, status: 'Completed' } })`.
