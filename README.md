# HotelApps — Royal Stay

HotelApps is a multi-app hotel food-ordering system for **Royal Stay**.  
This phase covers **frontend applications only**. The backend will be added later inside `hotelapps/backend/`.

## Overview

Three independent React + Vite frontend applications power the hotel workflow:

- **Customer** (`customer/`) — Mobile-first web app for hotel guests accessed via QR code to browse the menu, place orders, track status, view bills, and leave feedback.
- **Admin** (`admin/`) — Reception/management app for recording guest info, stay details, payment info, confirming bookings, and generating dynamic QR codes.
- **Kitchen** (`kitchen/`) — Kitchen staff display app for managing incoming orders through `New → Preparing → Ready → Completed`.

## Architecture

```
Guest arrives → Admin collects info & stay/payment details → Admin confirms booking → Dynamic QR code generated
→ Guest scans QR → Customer app → Menu → Cart → Checkout → Payment method → Place order
→ Kitchen receives & processes order → Customer tracks order → Delivered → Bill & Feedback
```

## Folder Structure

```text
hotelapps/
├── customer/               # Port 5173
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── admin/                  # Port 5174
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── kitchen/                # Port 5175
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
└── README.md
```

## Tech Stack

- **React** + **Vite** (JavaScript, HMR enabled)
- **React Router** (`react-router-dom`)
- **Plain CSS** (no Tailwind, Bootstrap, MUI, or Ant Design)
- **Icons:** `lucide-react`
- **QR Generation (Admin):** `qrcode.react` (dynamic from frontend state)

## Local URLs

| App | Directory | Development URL | Port |
| --- | --- | --- | --- |
| Backend API | `backend/` | http://localhost:5000/api/health | `5000` |
| Customer | `customer/` | http://localhost:5173 | `5173` |
| Admin | `admin/` | http://localhost:5174 | `5174` |
| Kitchen | `kitchen/` | http://localhost:5175 | `5175` |

## Setup & Development Commands

Each application is independent. Run each in its own terminal.

### Backend

```bash
cd backend
npm install
# Configure backend/.env (copy from backend/.env.example)
npm run seed   # Safe non-destructive upserts for staff, rooms, categories, foods
npm run dev
```

API health check: http://localhost:5000/api/health

### Customer

```bash
cd customer
npm install
npm run dev
```

Open http://localhost:5173

### Admin

```bash
cd admin
npm install
npm run dev
```

Open http://localhost:5174

### Kitchen

```bash
cd kitchen
npm install
npm run dev
```

Open http://localhost:5175

## Current Status

- **Backend (`backend/`):** Complete — Node.js, Express, MongoDB/Mongoose, bcryptjs, JWT in `httpOnly` cookies, Passport Google OAuth 2.0, Razorpay order + HMAC-SHA256 verification, authenticated Socket.IO rooms, Helmet, rate limiting, strict CORS, input validation, and centralized error handling.
- **Frontends (`customer/`, `admin/`, `kitchen/`):** Connected to the real backend via `VITE_API_URL` (`src/services/api.js` + `socket.io-client`). Approved UI preserved; mock data removed (`customer/src/data/menuData.js` removed).
- **Kitchen Scope:** Food Management, Order Details / Billing / Invoicing, and Reports & Analytics remain completely removed.

## External Credentials Required for Live Third-Party Services

Configure these in `backend/.env` when ready (otherwise the endpoints return clear `503` errors — nothing is faked):

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` — Real Google OAuth 2.0
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — Real Razorpay online payments

## Production Deployment Notes

- Set `NODE_ENV=production` (`secure: true`, `sameSite: 'none'` cookies automatically enabled).
- Point `MONGO_URI` to MongoDB Atlas (replica set enables native multi-document transactions automatically).
- Update `CUSTOMER_URL`, `ADMIN_URL`, `KITCHEN_URL`, and each frontend's `VITE_API_URL`.
