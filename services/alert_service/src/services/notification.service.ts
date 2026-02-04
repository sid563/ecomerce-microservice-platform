import { NotificationEvent } from '../types/notification.types';
import { websocketService } from './websocket.service';

class NotificationService {
    private static instance: NotificationService;

    private constructor() { }

    public static getInstance(): NotificationService {
        if (!NotificationService.instance) {
            NotificationService.instance = new NotificationService();
        }
        return NotificationService.instance;
    }

    /**
     * Process a notification event from Kafka
     */
    public async processNotification(event: NotificationEvent): Promise<void> {
        console.log(`⚡ Processing notification: ${event.eventType}`);
        console.log(`👥 Target users: ${event.targetUserIds.join(', ')}`);

        // Send notification to each target user
        for (const userId of event.targetUserIds) {
            await websocketService.sendToUser(userId, event);
        }

        console.log(`✅ Notification processed: ${event.eventType}`);
    }
}

export const notificationService = NotificationService.getInstance();
