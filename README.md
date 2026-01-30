# Microservices E-Commerce Platform

A production-grade microservices-based e-commerce platform built with Node.js, TypeScript, MongoDB, and modern best practices.

## Project Structure

```
microservices-ecommerce/
├── services/
│   ├── user_ui/          # Next.js frontend (Customer & Iworkbench)
│   └── api_service/      # Express.js backend API
├── shared/               # Shared TypeScript types
├── docker/               # Docker configurations
└── pnpm-workspace.yaml   # pnpm workspace config
```

## Tech Stack

### User UI
- Next.js 15 (App Router)
- TypeScript
- TailwindCSS
- React Hook Form + Zod
- JWT authentication

### API Service
- Node.js 20 LTS
- TypeScript
- Express.js
- MongoDB + Mongoose
- JWT + bcrypt
- Rate limiting
- Zod validation

## Getting Started

### Prerequisites
- Node.js 20 LTS
- pnpm (install: `npm install -g pnpm`)
- MongoDB (local or cloud)
- Docker (optional)

### Installation

```bash
# Install dependencies
pnpm install

# Start API service
cd services/api_service
pnpm dev

# Start User UI
cd services/user_ui
pnpm dev
```

## Features

### Phase 1: Authentication
- [x] User signup (Customer & Iworkbench roles)
- [x] User login with JWT
- [x] Rate limiting
- [x] Password hashing
- [ ] Refresh tokens
- [ ] Role-based access control

### Future Phases
- Product catalog
- Shopping cart
- Order management
- Payment integration
- Kafka event streaming
- Kubernetes deployment

## Environment Variables

See `.env.example` files in each service directory.

## License

MIT
