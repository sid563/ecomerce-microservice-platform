export interface NotificationEvent {
    eventType: string;
    targetUserIds: string[];
    payload: NotificationPayload;
    priority?: 'high' | 'medium' | 'low';
    timestamp: string;
}

export interface NotificationPayload {
    title: string;
    message: string;
    data?: Record<string, any>;
}

export interface StoredNotification extends NotificationEvent {
    id: string;
}

export interface UserConnection {
    userId: string;
    socketId: string;
}
