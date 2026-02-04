# Microservices E-Commerce Platform

A production-grade microservices-based e-commerce platform built with Node.js, TypeScript, MongoDB, Kafka, Redis, and modern best practices.

## Architecture

```mermaid
graph TB
    subgraph "Frontend"
        UI[User UI - Next.js]
    end
    
    subgraph "Backend Services"
        API[API Service - Express]
        ALERT[Alert Service - Socket.IO]
    end
    
    subgraph "Infrastructure"
        MONGO[(MongoDB)]
        REDIS[(Redis)]
        KAFKA[Kafka]
        ETCD[(Etcd)]
        ZK[Zookeeper]
    end
    
    UI -->|REST API| API
    UI <-->|WebSocket| ALERT
    API -->|Events| KAFKA
    KAFKA -->|Consume| ALERT
    API -->|Cache| REDIS
    ALERT -->|Online Users| REDIS
    API -->|Config| ETCD
    ALERT -->|Config| ETCD
    API -->|Data| MONGO
    KAFKA -->|Depends| ZK
```

## Project Structure

```
microservices-ecommerce/
├── services/
│   ├── user_ui/          # Next.js frontend (Customer & Iworkbench)
│   ├── api_service/      # Express.js backend API
│   └── alert_service/    # Real-time notifications (Socket.IO + Kafka)
├── shared/               # Shared TypeScript types
├── docker-compose.yml    # Infrastructure services
└── pnpm-workspace.yaml   # pnpm workspace config
```

## Tech Stack

### User UI
- **Next.js 15** (App Router)
- **TypeScript**
- **TailwindCSS**
- **React Hook Form + Zod**
- **Socket.IO Client** (real-time notifications)
- **JWT authentication**

### API Service
- **Node.js 20 LTS**
- **TypeScript**
- **Express.js**
- **MongoDB + Mongoose**
- **JWT + bcrypt**
- **Rate limiting**
- **Zod validation**
- **KafkaJS** (event producer)
- **Redis** (caching)
- **Etcd** (configuration)

### Alert Service
- **Node.js 20 LTS**
- **TypeScript**
- **Socket.IO** (WebSocket server)
- **KafkaJS** (event consumer)
- **Redis** (online users + offline notifications)
- **Etcd** (configuration)

### Infrastructure
- **MongoDB** - Primary database
- **Redis** - Caching & session management
- **Kafka** - Event streaming
- **Etcd** - Distributed configuration
- **Zookeeper** - Kafka coordination
- **Kafka UI** - Kafka management interface

## Getting Started

### Prerequisites
- **Node.js 20 LTS**
- **pnpm** (install: `npm install -g pnpm`)
- **Docker & Docker Compose**

### Quick Start

#### 1. Start Infrastructure Services

```bash
# Start all infrastructure services (Redis, Etcd, Kafka, etc.)
docker-compose up -d

# Verify all services are running
docker-compose ps

# View logs if needed
docker-compose logs -f kafka
```

**Services Started:**
- **Redis** - `localhost:6379`
- **Etcd** - `localhost:2379`
- **Kafka** - `localhost:9092`
- **Kafka UI** - `http://localhost:8080`
- **Zookeeper** - `localhost:2181`

#### 2. Seed Etcd Configuration

```bash
# Seed api_service configuration
pnpm --filter api_service exec tsx src/scripts/seed-etcd.ts
```

#### 3. Install Dependencies

```bash
# Install all workspace dependencies
pnpm install
```

#### 4. Start Services

```bash
# Option 1: Start all services concurrently
pnpm dev

# Option 2: Start services individually
pnpm dev:api      # API service on port 5000
pnpm dev:ui       # User UI on port 3000
pnpm dev:alert    # Alert service on port 4000
```

#### 5. Access Applications

- **User UI**: http://localhost:3000
- **API Service**: http://localhost:5000/api
- **Alert Service**: WebSocket on `ws://localhost:4000`
- **Kafka UI**: http://localhost:8080

### MongoDB Setup

You need a MongoDB instance. Options:

**Option 1: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update `services/api_service/.env` with connection string

**Option 2: Local MongoDB**
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7
```

## Features

### ✅ Implemented Features

#### Authentication & Authorization
- User signup (Customer & Iworkbench roles)
- User login with JWT
- Password hashing with bcrypt
- Role-based access control
- Rate limiting
- Session management with Redis

#### Real-time Notifications
- WebSocket connections via Socket.IO
- JWT authentication for WebSocket
- Kafka event streaming
- Online/offline user tracking
- Offline notification queue (Redis with TTL)
- Toast notifications in UI
- Auto-delivery of queued notifications on login

#### Infrastructure
- Distributed configuration with Etcd
- Redis caching for API responses
- Kafka event bus for microservices
- Docker Compose for local development

### 🚧 Future Phases
- [ ] Refresh tokens
- [ ] Product catalog service
- [ ] Shopping cart
- [ ] Order management service
- [ ] Payment integration
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Kubernetes deployment
- [ ] CI/CD pipeline

## Environment Variables

### API Service (`services/api_service/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
REDIS_HOST=localhost
REDIS_PORT=6379
KAFKA_BROKERS=localhost:9092
ETCD_HOSTS=localhost:2379
```

### Alert Service (`services/alert_service/.env`)
```env
PORT=4000
NODE_ENV=development
KAFKA_BROKERS=localhost:9092
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-secret-key
WS_CORS_ORIGIN=http://localhost:3000
OFFLINE_NOTIFICATION_TTL=86400
ETCD_HOSTS=localhost:2379
```

## API Documentation

### Authentication Endpoints

**POST** `/api/auth/signup`
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "customer"
}
```

**POST** `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**GET** `/api/auth/profile`
- Requires: `Authorization: Bearer <token>`

## Notification System

The platform includes a real-time notification system:

1. **Events Published** to Kafka topic `notifications`
2. **Alert Service Consumes** events
3. **Routes to Users** via WebSocket (online) or Redis (offline)
4. **UI Displays** toast notifications

Example notification event:
```typescript
{
  eventType: 'USER_REGISTERED',
  targetUserIds: ['userId'],
  payload: {
    title: 'Welcome! 🎉',
    message: 'Your account has been created successfully'
  }
}
```

## Docker Commands

```bash
# Start all infrastructure
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart specific service
docker-compose restart kafka

# Remove volumes (clean slate)
docker-compose down -v
```

## Development

### Adding a New Service

1. Create service directory in `services/`
2. Add to `pnpm-workspace.yaml`
3. Create `package.json` with `name: "service_name"`
4. Add dev script to root `package.json`

### Testing Notifications

1. Login to User UI
2. Check connection status (bottom-right indicator)
3. Perform actions (signup, login) to trigger notifications
4. Toast notifications appear in top-right corner

## Troubleshooting

### Kafka Connection Issues
```bash
# Check Kafka logs
docker-compose logs kafka

# Verify Kafka is running
docker-compose ps kafka
```

### Redis Connection Issues
```bash
# Test Redis connection
docker exec -it redis redis-cli ping
```

### WebSocket Not Connecting
1. Ensure alert-service is running
2. Check browser console for errors
3. Verify JWT token in cookies
4. Check CORS settings

## License

MIT
