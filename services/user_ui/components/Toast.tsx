'use client';

import { useEffect, useState } from 'react';

interface Toast {
    id: string;
    title: string;
    message: string;
    type: 'success' | 'info' | 'warning' | 'error';
}

interface ToastContainerProps {
    toasts: Toast[];
    onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 10000,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            maxWidth: '400px',
        }}>
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
            ))}
        </div>
    );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsExiting(true);
            setTimeout(() => onRemove(toast.id), 300);
        }, 5000);

        return () => clearTimeout(timer);
    }, [toast.id, onRemove]);

    const colors = {
        success: { bg: '#10b981', border: '#059669' },
        info: { bg: '#3b82f6', border: '#2563eb' },
        warning: { bg: '#f59e0b', border: '#d97706' },
        error: { bg: '#ef4444', border: '#dc2626' },
    };

    const icons = {
        success: '✅',
        info: '📬',
        warning: '⚠️',
        error: '❌',
    };

    const color = colors[toast.type];

    return (
        <div
            onClick={() => {
                setIsExiting(true);
                setTimeout(() => onRemove(toast.id), 300);
            }}
            style={{
                background: color.bg,
                borderLeft: `4px solid ${color.border}`,
                color: 'white',
                padding: '16px 20px',
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                cursor: 'pointer',
                transform: isExiting ? 'translateX(450px)' : 'translateX(0)',
                opacity: isExiting ? 0 : 1,
                transition: 'all 0.3s ease-in-out',
                animation: 'slideIn 0.3s ease-out',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ fontSize: '24px' }}>{icons[toast.type]}</div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '4px' }}>
                        {toast.title}
                    </div>
                    <div style={{ fontSize: '14px', opacity: 0.95 }}>
                        {toast.message}
                    </div>
                </div>
            </div>
        </div>
    );
}

export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (title: string, message: string, type: Toast['type'] = 'info') => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        setToasts((prev) => [...prev, { id, title, message, type }]);
    };

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return {
        toasts,
        showToast,
        removeToast,
    };
}
