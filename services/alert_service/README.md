# Alert Service - Quick Reference

## Running the Service

```bash
# Start all services
pnpm dev

# Or individually
pnpm dev:alert    # Alert service on port 4000
pnpm dev:api      # API service on port 5000
pnpm dev:ui       # User UI on port 3000
```

## Required Services

Before starting, ensure these are running:
- **Kafka**: localhost:9092
- **Redis**: localhost:6379
- **MongoDB**: (as configured in api_service)

## How It Works

1. **User connects** to user_ui and logs in
2. **Socket.IO client** connects to alert-service with JWT
3. **User is marked online** in Redis
4. **Any offline notifications** are delivered immediately
5. **New events** are routed in real-time

## Testing

### Test Signup Notification
1. Open http://localhost:3000
2. Sign up with a new account
3. Check browser console for: `📬 Received notification`
4. Welcome notification should appear

### Test Login Notification  
1. Login with existing credentials
2. Check console for login notification

### Test Offline Notifications
1. Login as User A (WebSocket connected)
2. Logout (WebSocket disconnects)
3. Trigger an event for User A from another service
4. Login again as User A
5. Queued notifications delivered immediately

## Client Integration

Use the `useNotifications` hook in React components:

```typescript
import { useNotifications } from '@/hooks/useNotifications';

function MyComponent() {
  const { notifications, isConnected } = useNotifications();
  
  return (
    <div>
      Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
      {notifications.map((notif) => (
        <div key={notif.timestamp}>
          <h4>{notif.payload.title}</h4>
          <p>{notif.payload.message}</p>
        </div>
      ))}
    </div>
  );
}
```

## Publishing Events (from other services)

```typescript
// In any microservice with Kafka producer
import { notificationProducerService } from './notification-producer.service';

await notificationProducerService.sendNotification({
  eventType: 'ORDER_PLACED',
  targetUserIds: ['user123'],
  payload: {
    title: 'Order Confirmed',
    message: 'Your order #5678 has been placed',
    data: { orderId: '5678' }
  },
  priority: 'high'
});
```

## Redis Keys

- **Online users**: `online:{userId}` → `socketId`
- **Offline notifications**: `offline:{userId}` → `[notifications]` (TTL: 24h)

## Ports

- **alert_service**: 4000
- **api_service**: 5000  
- **user_ui**: 3000
- **Kafka**: 9092
- **Redis**: 6379
