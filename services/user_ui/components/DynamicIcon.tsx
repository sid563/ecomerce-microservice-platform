import {
    LayoutDashboard,
    ShoppingBasket,
    ShoppingCart,
    Users,
    Settings,
    ChevronDown,
    ChevronRight,
    Circle,
    FileText,
    Truck,
    Package
} from 'lucide-react';

interface DynamicIconProps {
    name: string;
    className?: string;
    size?: number;
}

const IconMap: Record<string, any> = {
    LayoutDashboard,
    ShoppingBasket,
    ShoppingCart,
    Users,
    Settings,
    FileText,
    Truck,
    Package
};

export const DynamicIcon = ({ name, className, size = 20 }: DynamicIconProps) => {
    const IconComponent = IconMap[name];

    if (!IconComponent) {
        return <Circle className={className} size={size} />;
    }

    return <IconComponent className={className} size={size} />;
};
