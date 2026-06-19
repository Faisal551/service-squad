# Service Squad Frontend

React Native Expo mobile app with authentication, protected navigation, and API integration.

## Tech Stack

- React Native with Expo
- TypeScript
- React Navigation
- Axios
- TanStack React Query
- React Hook Form + Zod
- AsyncStorage

## Prerequisites

- Node.js 18+
- Expo CLI (via npx)
- Expo Go app or Android/iOS emulator

## Installation

```bash
cd frontend
npm install
```

## Environment Variables

Create or update `.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000
```

For physical device testing, use your computer's local IP instead of `localhost`.

## Run Commands

```bash
# Start Expo dev server
npm start

# Run on Android emulator
npm run android

# Run on iOS simulator (macOS only)
npm run ios

# Run in web browser
npm run web
```

## Features

- Login / Register / Logout
- Home and Profile screens
- Protected navigation (auth vs main stacks)
- JWT token storage in AsyncStorage
- Automatic token refresh on 401
- Profile update and password change
- Form validation with Zod

## Project Structure

```
frontend/
├── src/
│   ├── screens/          # Login, Register, Home, Profile
│   ├── navigation/       # Auth, Main, and App navigators
│   ├── components/       # Reusable UI (Button, Input, etc.)
│   ├── services/
│   │   ├── api/          # Axios client and API modules
│   │   └── storage/      # AsyncStorage token helpers
│   ├── hooks/            # useAuth, useProfile hooks
│   ├── context/          # AuthContext provider
│   ├── types/            # TypeScript interfaces
│   ├── constants/        # API URLs, theme, storage keys
│   ├── utils/            # Validation schemas, error helpers
│   └── assets/           # Static assets
├── App.tsx               # Root entry with providers
├── app.json              # Expo configuration
├── package.json
├── tsconfig.json
└── .env
```

## Clean Architecture Layers

| Layer | Location | Responsibility |
|-------|----------|----------------|
| Presentation | `screens/`, `components/`, `navigation/` | UI and user interaction |
| Application | `hooks/`, `context/` | State management and use cases |
| Domain | `types/`, `utils/validation.ts` | Business types and validation rules |
| Infrastructure | `services/` | API calls and local storage |

## File Descriptions

| File | Purpose |
|------|---------|
| `App.tsx` | Wraps app with QueryClient, Auth, Navigation providers |
| `context/AuthContext.tsx` | Manages auth state, login/register/logout |
| `services/api/client.ts` | Axios instance with auth interceptors |
| `services/api/auth.api.ts` | Auth API endpoints |
| `services/api/users.api.ts` | User profile API endpoints |
| `services/storage/tokenStorage.ts` | Persist tokens and user in AsyncStorage |
| `navigation/AppNavigator.tsx` | Switches between Auth and Main stacks |
| `hooks/useAuth.ts` | Auth mutations with React Query |
| `hooks/useProfile.ts` | Profile query and update mutations |
| `utils/validation.ts` | Zod schemas for all forms |

## Connecting to Backend

1. Start the backend on port 5000
2. Set `EXPO_PUBLIC_API_URL` in `.env`
3. Restart Expo after changing env variables

The app communicates with these endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /users/me`
- `PATCH /users/me`
- `PATCH /users/change-password`
