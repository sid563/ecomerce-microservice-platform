import { kafkaProducerService } from './kafka-producer.service';
import { config } from '../config';

interface NotificationEvent {
    eventType: string;
    targetUserIds: string[];
    payload: {
        title: string;
        message: string;
        data?: Record<string, any>;
    };
    priority?: 'high' | 'medium' | 'low';
    timestamp: string;
}

class NotificationProducerService {
    private static instance: NotificationProducerService;
    private topic: string = 'notifications';

    private constructor() { }

    public static getInstance(): NotificationProducerService {
        if (!NotificationProducerService.instance) {
            NotificationProducerService.instance = new NotificationProducerService();
        }
        return NotificationProducerService.instance;
    }

    /**
     * Send a notification event to the notifications topic
     */
    public async sendNotification(event: Omit<NotificationEvent, 'timestamp'>): Promise<void> {
        const notificationEvent: NotificationEvent = {
            ...event,
            timestamp: new Date().toISOString(),
        };

        try {
            await kafkaProducerService.sendMessage(this.topic, notificationEvent);
            console.log(`🔔 Notification sent: ${event.eventType}`);
        } catch (error) {
            console.error('❌ Failed to send notification:', error);
            // Don't throw - notification sending should not break the main flow
        }
    }

    /**
     * Send welcome notification to a new user
     */
    public async sendWelcomeNotification(userId: string, email: string): Promise<void> {
        await this.sendNotification({
            eventType: 'USER_REGISTERED',
            targetUserIds: [userId],
            payload: {
                title: 'Welcome! 🎉',
                message: `Welcome to our e-commerce platform, ${email}!`,
                data: {
                    userId,
                    email,
                },
            },
            priority: 'medium',
        });
    }

    /**
     * Send login notification
     */
    public async sendLoginNotification(userId: string, email: string): Promise<void> {
        await this.sendNotification({
            eventType: 'USER_LOGIN',
            targetUserIds: [userId],
            payload: {
                title: 'Login Detected',
                message: `You logged in from a new session`,
                data: {
                    userId,
                    email,
                    loginTime: new Date().toISOString(),
                },
            },
            priority: 'low',
        });
    }
}

export const notificationProducerService = NotificationProducerService.getInstance();
