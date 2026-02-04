import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import Cookies from 'js-cookie';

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

export function useNotifications() {
    const [notifications, setNotifications] = useState<NotificationEvent[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        // Get JWT token from Cookies (not localStorage)
        const accessToken = Cookies.get('accessToken');

        if (!accessToken) {
            console.log('No access token found, skipping WebSocket connection');
            return;
        }

        // Connect to alert-service
        const socket = io('http://localhost:4000', {
            auth: {
                token: accessToken,
            },
        });

        socketRef.current = socket;

        // Connection events
        socket.on('connect', () => {
            console.log('✅ Connected to notification service');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('❌ Disconnected from notification service');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('❌ Connection error:', error.message);
            setIsConnected(false);
        });

        // Notification events
        socket.on('notification', (notification: NotificationEvent) => {
            console.log('📬 Received notification:', notification);
            setNotifications((prev) => [notification, ...prev]);

            // Show browser notification if permission granted
            if (Notification.permission === 'granted') {
                new Notification(notification.payload.title, {
                    body: notification.payload.message,
                    icon: '/favicon.ico',
                });
            }

            // Acknowledge receipt (optional)
            if ('id' in notification) {
                socket.emit('notification:ack', (notification as any).id);
            }
        });

        // Cleanup on unmount
        return () => {
            socket.disconnect();
        };
    }, []);

    // Request notification permission on mount
    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
    }, []);

    const clearNotifications = () => {
        setNotifications([]);
    };

    return {
        notifications,
        isConnected,
        clearNotifications,
    };
}
