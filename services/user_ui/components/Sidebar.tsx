'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';
import { DynamicIcon } from './DynamicIcon';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface MenuItem {
    _id: string;
    key: string;
    label: string;
    icon?: string;
    path?: string;
    children?: MenuItem[];
}

const SidebarItem = ({ item, depth = 0 }: { item: MenuItem; depth?: number }) => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    // Check if any child is active to auto-expand
    const isActive = item.path === pathname;
    const isChildActive = hasChildren && item.children?.some(child => child.path === pathname);

    useEffect(() => {
        if (isChildActive) {
            setIsOpen(true);
        }
    }, [isChildActive]);

    const handleToggle = () => {
        if (hasChildren) {
            setIsOpen(!isOpen);
        }
    };

    const paddingLeft = depth * 12 + 12;

    return (
        <div className="mb-1">
            {hasChildren ? (
                <div
                    onClick={handleToggle}
                    className={`flex items-center justify-between px-4 py-2 cursor-pointer transition-colors rounded-lg mx-2 ${isChildActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        {item.icon && <DynamicIcon name={item.icon} size={18} />}
                        <span className="font-medium text-sm">{item.label}</span>
                    </div>
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </div>
            ) : (
                <Link
                    href={item.path || '#'}
                    className={`flex items-center px-4 py-2 transition-colors rounded-lg mx-2 ${isActive
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        {item.icon && <DynamicIcon name={item.icon} size={18} />}
                        <span className="font-medium text-sm">{item.label}</span>
                    </div>
                </Link>
            )}

            {hasChildren && isOpen && (
                <div className="mt-1 ml-4 border-l border-gray-200">
                    {item.children?.map((child) => (
                        <SidebarItem key={child._id} item={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

export const Sidebar = () => {
    const [menu, setMenu] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get('/menus/my-menu');
                if (response.data.success) {
                    setMenu(response.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch menu', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMenu();
    }, []);

    if (loading) {
        return (
            <div className="w-64 h-full bg-white border-r border-gray-200 p-4 space-y-4">
                <div className="h-8 bg-gray-200 rounded animate-pulse" />
                <div className="h-8 bg-gray-200 rounded animate-pulse w-3/4" />
                <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2" />
            </div>
        );
    }

    return (
        <aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0 z-30">
            <div className="h-16 flex items-center px-6 border-b border-gray-200">
                <span className="text-xl font-bold text-indigo-600">AdminPanel</span>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
                {menu.map((item) => (
                    <SidebarItem key={item._id} item={item} />
                ))}
            </div>

            <div className="p-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">© 2026 E-Commerce</p>
            </div>
        </aside>
    );
};
