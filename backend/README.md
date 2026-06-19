# Service Squad Backend

NestJS REST API with MongoDB, JWT authentication, and Swagger documentation.

## Tech Stack

- NestJS
- TypeScript
- MongoDB + Mongoose
- JWT Authentication (access + refresh tokens)
- bcrypt password hashing
- Swagger / OpenAPI
- Class Validator & Class Transformer

## Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or Atlas)

## MongoDB Setup

### Option 1: Local MongoDB

1. Install MongoDB Community Edition from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start the MongoDB service:
   ```bash
   # Windows (if installed as service)
   net start MongoDB

   # macOS (Homebrew)
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod
   ```
3. Default connection URI: `mongodb://localhost:27017/service-squad`

### Option 2: MongoDB Atlas (Cloud)

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user and whitelist your IP
3. Copy the connection string and set `MONGODB_URI` in `.env`

## Installation

```bash
cd backend
npm install
```

## Environment Variables

Copy `.env` and update values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/service-squad
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=7d
```

## Run Commands

```bash
# Development (hot reload)
npm run start:dev

# Production build
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

## Swagger Documentation

Once the server is running, open:

**http://localhost:5000/api/docs**

Use Swagger UI to explore and test all endpoints. For protected routes, click **Authorize** and paste your access token as `Bearer <token>`.

## API Endpoints

### Auth

| Method | Endpoint       | Description        | Auth |
|--------|----------------|--------------------|------|
| POST   | /auth/register | Register new user  | No   |
| POST   | /auth/login    | Login              | No   |
| POST   | /auth/refresh  | Refresh tokens     | No*  |
| POST   | /auth/logout   | Logout             | Yes  |

*Refresh requires a valid refresh token in the request body.

### Users

| Method | Endpoint                 | Description      | Auth |
|--------|--------------------------|------------------|------|
| GET    | /users/me                | Get profile      | Yes  |
| PATCH  | /users/me                | Update profile   | Yes  |
| PATCH  | /users/change-password   | Change password  | Yes  |

## Project Structure

```
backend/
├── src/
│   ├── auth/                 # Registration, login, refresh, logout
│   ├── users/                # Profile and password management
│   ├── common/filters/       # Global exception filter
│   ├── config/               # Environment configuration
│   ├── database/             # MongoDB connection module
│   ├── guards/               # JWT auth guards
│   ├── decorators/           # @CurrentUser, @Public
│   ├── schemas/              # Mongoose schemas
│   ├── app.module.ts
│   └── main.ts
├── package.json
├── nest-cli.json
├── tsconfig.json
└── .env
```
