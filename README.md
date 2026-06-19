# Service Squad

A local services marketplace monorepo: customers discover and contact service providers on mobile, providers manage their business profile, and admins moderate the platform from a web dashboard.

## Project Structure

```
service-squad/
├── frontend/      # React Native Expo mobile app (customers & providers)
├── backend/       # NestJS REST API
├── admin/         # React admin web panel (Vite)
├── README.md
└── .gitignore
```

## Tech Stack

| Layer    | Technologies |
|----------|-------------|
| Mobile   | React Native, Expo, TypeScript, React Navigation, Axios, TanStack Query, React Hook Form, Zod, AsyncStorage |
| Admin    | React, TypeScript, Vite, React Router, Axios |
| Backend  | NestJS, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Swagger, Class Validator, Twilio, Nodemailer |
| Database | MongoDB |

## Features

### Mobile app
- Sign up with **email or Pakistani phone** + OTP verification
- Login with email or phone + password
- Browse service **categories** and filter providers by city
- View provider profiles, ratings, and reviews
- Contact providers via **WhatsApp**
- Write and read reviews
- **Become a Service Provider** — onboarding, dashboard, and profile editing

### Admin panel
- Secure admin login
- Dashboard with marketplace stats
- Manage **categories** (name, emoji icon, active/inactive)
- Approve, reject, or suspend **providers**
- Moderate **reviews** (publish, hide, delete)
- Paginated lists with loading states

### Backend API
- JWT access + refresh token authentication
- Role-based access (`customer`, `provider`, `admin`)
- Public marketplace endpoints + protected user/provider routes
- Swagger API documentation

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- MongoDB (local or Atlas)
- Expo Go (physical device) or Android/iOS emulator

### 1. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and edit as needed:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
copy .env.example .env
```

Or create `backend/.env` manually:

Seed sample data (categories, admin user, demo providers):

```bash
npm run seed
```

Start the API:

```bash
npm run start:dev
```

- API: http://localhost:5000
- Swagger: http://localhost:5000/api/docs

### 2. Mobile app

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
copy .env.example .env
```

> On a physical device, replace `localhost` with your machine's LAN IP (e.g. `http://192.168.1.100:5000`).

```bash
npm start
```

Press `a` for Android, `i` for iOS, or scan the QR code with Expo Go.

### 3. Admin panel

```bash
cd admin
npm install
```

Copy `.env.example` to `.env`:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
copy .env.example .env
```

```bash
npm run dev
```

Open the URL shown in the terminal (typically http://localhost:5173).

## Default Credentials

| Role  | Email / Phone              | Password   | Notes |
|-------|----------------------------|------------|-------|
| Admin | `admin@servicesquad.com`   | `Admin123!`| Created by `npm run seed` in backend |
| Dev OTP | —                        | `1234`     | Used when `TWILIO_SKIP` / `EMAIL_OTP_SKIP` are enabled |

## Authentication Flow

1. User signs up with email or phone and verifies via OTP (`POST /auth/send-otp`, then `POST /auth/register`).
2. User logs in with email or phone + password (`POST /auth/login`).
3. Backend returns JWT access and refresh tokens.
4. Tokens are stored in AsyncStorage on mobile (admin uses local storage).
5. Axios attaches the access token to API requests; 401 responses trigger a refresh.
6. Logout clears local tokens and invalidates the refresh token on the server.

## API Overview

Full endpoint details are available in Swagger after starting the backend.

| Area | Examples |
|------|----------|
| Auth | `POST /auth/send-otp`, `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout` |
| Users | `GET /users/me`, `PATCH /users/me`, `PATCH /users/change-password` |
| Categories | `GET /categories` (public), admin CRUD under `/categories` |
| Providers | `GET /providers`, `GET /providers/:id`, `POST /providers`, `PATCH /providers/me` |
| Reviews | Provider review listing and creation |
| Admin | `GET /admin/dashboard`, `/admin/providers`, `/admin/reviews` (admin role required) |

## Architecture

```
┌──────────────────┐                    ┌──────────────────┐
│  Expo Mobile App │◄──── HTTP/REST ───►│   NestJS API     │
│  (customers &    │     JWT Auth       │   (TypeScript)   │
│   providers)     │                    └────────┬─────────┘
└──────────────────┘                             │
                                                 │ Mongoose
┌──────────────────┐                           ▼
│  Admin Web App   │◄──── HTTP/REST ───►   ┌──────────┐
│  (Vite + React)  │     JWT Auth         │ MongoDB  │
└──────────────────┘                      └──────────┘
```

## Development Commands

| Command | Location | Description |
|---------|----------|-------------|
| `npm run start:dev` | backend | Start API with hot reload |
| `npm run build` | backend | Build API for production |
| `npm run seed` | backend | Seed admin, categories, and sample data |
| `npm start` | frontend | Start Expo dev server |
| `npm run android` | frontend | Run on Android emulator |
| `npm run ios` | frontend | Run on iOS simulator |
| `npm run dev` | admin | Start admin dev server |
| `npm run build` | admin | Build admin for production |

## Documentation

- [Backend README](./backend/README.md) — API setup, MongoDB, Swagger
- [Frontend README](./frontend/README.md) — Mobile app setup and architecture

## Key Files

### Backend

| File | Description |
|------|-------------|
| `src/main.ts` | App bootstrap, CORS, validation, Swagger |
| `src/app.module.ts` | Root module wiring |
| `src/auth/` | Login, register, OTP |
| `src/providers/` | Provider marketplace logic |
| `src/categories/` | Service categories |
| `src/reviews/` | Customer reviews |
| `src/admin/` | Admin dashboard and moderation |
| `scripts/seed.ts` | Database seed script |

### Mobile

| File | Description |
|------|-------------|
| `App.tsx` | Root component with providers |
| `src/context/AuthContext.tsx` | Auth state |
| `src/navigation/` | Auth, main, home, and profile stacks |
| `src/screens/` | Auth, home, provider, and profile screens |
| `src/hooks/` | React Query hooks for API data |
| `src/services/api/` | Axios client with token refresh |

### Admin

| File | Description |
|------|-------------|
| `src/pages/` | Dashboard, categories, providers, reviews |
| `src/components/` | Pagination, loaders, dialogs, toasts |
| `src/api.ts` | Axios client and auth helpers |

## MongoDB & Swagger

See [backend/README.md](./backend/README.md) for MongoDB installation (local or Atlas) and Swagger usage.
