# Hospital Management System (HMS) - Full Stack

Production-style full-stack HMS platform with public website + role-based dashboards.

## Tech Stack
- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Chart.js
- Backend: Node.js, Express, JWT, RBAC, Zod validation
- Database: PostgreSQL

## Project Structure
- `backend/` API server with modular architecture
- `frontend/` public website + dashboards
- `database/` SQL schema and seed scripts

## Backend Modules
- `auth`
- `users`
- `doctors`
- `patients`
- `appointments`
- `billing`
- `diagnostics`
- `admissions`
- `reports`
- `emr`

Every module includes:
- controller
- service
- routes
- validation
- model

## Quick Start

### 1) Database
```sql
CREATE DATABASE hms;
```
Run:
```bash
psql -d hms -f database/schema.sql
psql -d hms -f database/seed.sql
```

### 2) Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed:admin
npm run seed:doctors
npm run dev
```

### 3) Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend default: `http://localhost:5173`
Backend default: `http://localhost:5000`

## API Base
`/api/v1`

## Key API Endpoints

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

### Doctors
- `GET /api/v1/doctors`
- `POST /api/v1/doctors`

### Patients
- `GET /api/v1/patients`
- `POST /api/v1/patients`
- `GET /api/v1/patients/me`

### Appointments
- `GET /api/v1/appointments`
- `POST /api/v1/appointments`
- `PATCH /api/v1/appointments/:id/status`

### EMR
- `POST /api/v1/emr/records`
- `POST /api/v1/emr/prescriptions`
- `GET /api/v1/emr/records/:patientId`
- `GET /api/v1/emr/prescriptions/:patientId`

### Diagnostics
- `POST /api/v1/diagnostics`
- `POST /api/v1/diagnostics/report`
- `GET /api/v1/diagnostics/:patientId`

### Billing
- `POST /api/v1/billing`
- `GET /api/v1/billing`
- `GET /api/v1/billing/summary`
- `GET /api/v1/billing/payment-methods`
- `GET /api/v1/billing/:patientId`
- `POST /api/v1/billing/pay`

### Admissions
- `GET /api/v1/admissions`
- `POST /api/v1/admissions`
- `PATCH /api/v1/admissions/:id/discharge`

### Reports
- `GET /api/v1/reports/analytics`

## Roles
- `admin`
- `doctor`
- `nurse`
- `receptionist`
- `lab_technician`
- `patient`

## Deployment

### Frontend (Vercel)
- Set root to `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Env: `VITE_API_BASE_URL=https://<backend-domain>/api/v1`

### Backend (Render/Railway)
- Root: `backend`
- Start command: `npm start`
- Env: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `PORT`

### Database
- Use managed PostgreSQL (Render, Railway, Neon, Supabase)
- Run schema + seed scripts once after provisioning

## Notes
- Register users via API so passwords are hashed with bcrypt.
- To create a local admin quickly, run `npm run seed:admin` inside `backend`.
- To create demo doctor profiles for booking and staff pages, run `npm run seed:doctors` inside `backend`.
- Create patient profile after patient registration (`POST /api/v1/patients`).
- Create doctor profile for doctor users (`POST /api/v1/doctors`).
- Billing now supports payment methods, insurance coverage, service summaries, flexible invoice terms, and admin summary views.
