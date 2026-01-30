# API Service

Express.js backend API for the e-commerce platform.

## Features

- ✅ User authentication (signup/login)
- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt
- ✅ Rate limiting
- ✅ Input validation with Zod
- ✅ MongoDB with Mongoose
- ✅ Role-based access (Customer & Iworkbench)
- ✅ Security middleware (Helmet, CORS, Mongo Sanitize)

## API Endpoints

### Authentication

**POST** `/api/auth/signup`
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "customer" // or "iworkbench"
}
```

**POST** `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**GET** `/api/auth/profile` (Protected)
- Headers: `Authorization: Bearer <token>`

### Health Check

**GET** `/api/health`

## Setup

1. Copy `.env.example` to `.env`
2. Update MongoDB URI and JWT secrets
3. Install dependencies: `pnpm install`
4. Run development server: `pnpm dev`

## Environment Variables

See `.env.example` for required variables.

## Tech Stack

- Express.js
- TypeScript
- MongoDB + Mongoose
- JWT
- Bcrypt
- Zod
- Rate limiting
