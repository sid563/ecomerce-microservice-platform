import Redis from 'ioredis';
import { config } from '../config';
import { StoredNotification } from '../types/notification.types';

class RedisService {
    private client: Redis;
    private static instance: RedisService;

    private constructor() {
        this.client = new Redis({
            host: config.redis.host,
            port: config.redis.port,
            retryStrategy: (times) => {
                const delay = Math.min(times * 50, 2000);
                return delay;
            },
        });

        this.client.on('connect', () => {
            console.log('✅ Redis connected');
        });

        this.client.on('error', (err) => {
            console.error('❌ Redis error:', err);
        });
    }

    public static getInstance(): RedisService {
        if (!RedisService.instance) {
            RedisService.instance = new RedisService();
        }
        return RedisService.instance;
    }

    /**
     * Mark a user as online and store their socket ID
     */
    public async setUserOnline(userId: string, socketId: string): Promise<void> {
        const key = `online:${userId}`;
        await this.client.set(key, socketId);
        console.log(`👤 User ${userId} is now online (socket: ${socketId})`);
    }

    /**
     * Mark a user as offline and remove their socket ID
     */
    public async setUserOffline(userId: string): Promise<void> {
        const key = `online:${userId}`;
        await this.client.del(key);
        console.log(`👤 User ${userId} is now offline`);
    }

    /**
     * Get the socket ID for an online user
     */
    public async getUserSocketId(userId: string): Promise<string | null> {
        const key = `online:${userId}`;
        return await this.client.get(key);
    }

    /**
     * Check if a user is online
     */
    public async isUserOnline(userId: string): Promise<boolean> {
        const socketId = await this.getUserSocketId(userId);
        return socketId !== null;
    }

    /**
     * Store a notification for an offline user with TTL
     */
    public async storeOfflineNotification(userId: string, notification: StoredNotification): Promise<void> {
        const key = `offline:${userId}`;

        // Get existing notifications
        const existing = await this.client.get(key);
        let notifications: StoredNotification[] = existing ? JSON.parse(existing) : [];

        // Add new notification
        notifications.push(notification);

        // Store back with TTL
        await this.client.setex(
            key,
            config.offlineNotificationTTL,
            JSON.stringify(notifications)
        );

        console.log(`📬 Stored offline notification for user ${userId}`);
    }

    /**
     * Get all offline notifications for a user
     */
    public async getOfflineNotifications(userId: string): Promise<StoredNotification[]> {
        const key = `offline:${userId}`;
        const data = await this.client.get(key);

        if (!data) {
            return [];
        }

        return JSON.parse(data);
    }

    /**
     * Clear offline notifications for a user (after delivery)
     */
    public async clearOfflineNotifications(userId: string): Promise<void> {
        const key = `offline:${userId}`;
        await this.client.del(key);
        console.log(`🗑️ Cleared offline notifications for user ${userId}`);
    }

    /**
     * Get the Redis client instance
     */
    public getClient(): Redis {
        return this.client;
    }

    /**
     * Close Redis connection
     */
    public async disconnect(): Promise<void> {
        await this.client.quit();
        console.log('👋 Redis disconnected');
    }
}

export const redisService = RedisService.getInstance();
