'use client';

import { useNotifications } from '@/hooks/useNotifications';
import { useEffect } from 'react';
import { ToastContainer, useToast } from './Toast';

export function NotificationTester() {
    const { notifications, isConnected } = useNotifications();
    const { toasts, showToast, removeToast } = useToast();

    useEffect(() => {
        console.log('🔔 Notification System Status:', isConnected ? 'Connected' : 'Disconnected');
    }, [isConnected]);

    // Show toast for new notifications
    useEffect(() => {
        if (notifications.length > 0) {
            const latestNotification = notifications[0];
            console.log('📬 New notification:', latestNotification);

            showToast(
                latestNotification.payload.title,
                latestNotification.payload.message,
                latestNotification.priority === 'high' ? 'warning' : 'info'
            );
        }
    }, [notifications]);

    return (
        <>
            <ToastContainer toasts={toasts} onRemove={removeToast} />

            <div style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                background: isConnected ? '#10b981' : '#ef4444',
                color: 'white',
                padding: '12px 20px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                zIndex: 9999,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: 'white',
                        animation: isConnected ? 'pulse 2s infinite' : 'none',
                    }} />
                    <span>
                        {isConnected ? '🟢 Notifications' : '🔴 Disconnected'}
                    </span>
                </div>
            </div>

            <style jsx global>{`
                @keyframes slideIn {
                    from {
                        transform: translateX(450px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.5;
                    }
                }
            `}</style>
        </>
    );
}
