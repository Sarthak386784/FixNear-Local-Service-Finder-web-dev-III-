# FixNear – Local Service Finder (MERN)

Find trusted plumbers, electricians and tutors nearby, send job requests and rate the work.
Every provider shows a **trust score** (average rating + completed jobs) computed with a MongoDB **aggregation pipeline**.

**Stack:** express, mongoose, dotenv, bcrypt, jsonwebtoken (backend) · react, react-router-dom, Fetch API, Context API (frontend)

## Requirements
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas URI (put it in `backend/.env` as `MONGO_URI`)

## Run locally (3 steps)
```bash
# 1. install everything
cd backend  && npm install
cd ../frontend && npm install

# 2. (optional but recommended) load demo data
cd ../backend && npm run seed

# 3. start both servers (two terminals)
cd backend  && npm run dev      # http://localhost:5000
cd frontend && npm run dev      # http://localhost:5173
```

## Demo accounts (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@fixnear.com | Admin@123 |
| Customer | customer@fixnear.com | Customer@123 |
| Provider | ramesh@fixnear.com | Provider@123 |

## Features (all requirements covered)
- Register / login with **JWT access + refresh tokens**, passwords hashed with **bcrypt**
- Roles **customer / provider / admin** with **RBAC middleware** (`backend/middleware/auth.js`)
- Provider profile: skills, area, rates
- Search by service and area; customer sends a job request
- Provider accepts / rejects; status flow **requested → accepted → completed** (or rejected)
- Customer rates provider after completion (one review per job)
- **Trust score** on every provider (avg rating + completed jobs) via aggregation (`backend/routes/providers.js`)
- Admin dashboard: stats, manage users, hide/show providers, view all requests

## Collections
User, Provider, ServiceRequest, Review

## API overview
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /login, /refresh, /logout | public / auth |
| GET | /api/auth/me | auth |
| GET | /api/providers?service=&area= | public |
| GET | /api/providers/:id | public |
| GET/PUT | /api/providers/me/profile | provider |
| POST | /api/requests | customer |
| GET | /api/requests/mine | customer, provider |
| PATCH | /api/requests/:id/status | provider |
| POST | /api/reviews | customer |
| GET | /api/reviews/provider/:id | public |
| GET/DELETE/PATCH | /api/admin/... | admin |

## Deployment (for the Live Link)
**Backend → Render** (root dir `backend`, build `npm install`, start `npm start`).
Env vars: `MONGO_URI` (Atlas), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` (your frontend URL).

**Frontend → Vercel / Netlify** (root dir `frontend`, build `npm run build`, output `dist`).
Env var: `VITE_API_URL=https://YOUR-BACKEND.onrender.com/api`

Run `npm run seed` once against the Atlas DB (set `MONGO_URI` locally to the Atlas URI) to create demo data.
