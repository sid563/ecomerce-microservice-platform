import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { config } from '../config';
import { authService } from './auth.service';
import { redisService } from './redis.service';
import { NotificationEvent } from '../types/notification.types';

class WebSocketService {
    private io: SocketIOServer | null = null;
    private static instance: WebSocketService;

    private constructor() { }

    public static getInstance(): WebSocketService {
        if (!WebSocketService.instance) {
            WebSocketService.instance = new WebSocketService();
        }
        return WebSocketService.instance;
    }

    /**
     * Initialize Socket.IO server
     */
    public initialize(server: HTTPServer): void {
        this.io = new SocketIOServer(server, {
            cors: {
                origin: config.websocket.cors.origin,
                credentials: true,
            },
        });

        // Authentication middleware
        this.io.use(async (socket, next) => {
            try {
                console.log('🔐 Auth attempt - handshake.auth:', socket.handshake.auth);
                console.log('🔐 Auth attempt - handshake.query:', socket.handshake.query);

                const token = authService.extractToken(
                    socket.handshake.auth.token,
                    socket.handshake.query.token as string
                );

                if (!token) {
                    console.log('❌ No token found in auth or query');
                    return next(new Error('Authentication error: No token provided'));
                }

                console.log('🔑 Token found, verifying...');
                const payload = authService.verifyToken(token);

                if (!payload) {
                    console.log('❌ Token verification failed');
                    return next(new Error('Authentication error: Invalid token'));
                }

                console.log('✅ Token verified for user:', payload.userId);

                // Attach user info to socket
                socket.data.userId = payload.userId;
                socket.data.email = payload.email;
                socket.data.role = payload.role;

                next();
            } catch (error) {
                console.error('❌ Auth error:', error);
                next(new Error('Authentication error'));
            }
        });

        // Connection handler
        this.io.on('connection', async (socket: Socket) => {
            const userId = socket.data.userId;
            console.log(`🔌 User connected: ${userId} (socket: ${socket.id})`);

            // Mark user as online
            await redisService.setUserOnline(userId, socket.id);

            // Send any queued offline notifications
            await this.deliverOfflineNotifications(socket);

            // Handle disconnection
            socket.on('disconnect', async () => {
                console.log(`🔌 User disconnected: ${userId} (socket: ${socket.id})`);
                await redisService.setUserOffline(userId);
            });

            // Handle acknowledgment of notification receipt (optional)
            socket.on('notification:ack', (notificationId: string) => {
                console.log(`✅ Notification ${notificationId} acknowledged by ${userId}`);
            });
        });

        console.log(`✅ WebSocket server initialized on port ${config.port}`);
    }

    /**
     * Deliver queued offline notifications to a newly connected user
     */
    private async deliverOfflineNotifications(socket: Socket): Promise<void> {
        const userId = socket.data.userId;
        const offlineNotifications = await redisService.getOfflineNotifications(userId);

        if (offlineNotifications.length > 0) {
            console.log(`📬 Delivering ${offlineNotifications.length} offline notifications to ${userId}`);

            for (const notification of offlineNotifications) {
                socket.emit('notification', notification);
            }

            // Clear notifications after delivery
            await redisService.clearOfflineNotifications(userId);
        }
    }

    /**
     * Send notification to a specific user
     */
    public async sendToUser(userId: string, notification: NotificationEvent): Promise<void> {
        if (!this.io) {
            console.error('❌ WebSocket server not initialized');
            return;
        }

        const socketId = await redisService.getUserSocketId(userId);

        if (socketId) {
            // User is online, send immediately
            this.io.to(socketId).emit('notification', notification);
            console.log(`📤 Sent notification to online user ${userId}`);
        } else {
            // User is offline, store in Redis
            await redisService.storeOfflineNotification(userId, {
                ...notification,
                id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            });
            console.log(`📥 Stored notification for offline user ${userId}`);
        }
    }

    /**
     * Broadcast notification to all connected clients
     */
    public broadcast(notification: NotificationEvent): void {
        if (!this.io) {
            console.error('❌ WebSocket server not initialized');
            return;
        }

        this.io.emit('notification', notification);
        console.log('📡 Broadcast notification to all users');
    }

    /**
     * Get Socket.IO server instance
     */
    public getIO(): SocketIOServer | null {
        return this.io;
    }
}

export const websocketService = WebSocketService.getInstance();
