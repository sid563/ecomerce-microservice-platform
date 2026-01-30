import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { Menu } from '../models/Menu.model';

// Helper to recursively filter menu items by role
const filterMenuByRole = (items: any[], role: string): any[] => {
    return items
        .filter((item) => item.roles.includes(role))
        .map((item) => {
            // Clone to avoid mutation if using lean() or objects
            // Mongoose documents need to be converted to object if not using .lean()
            const newItem = item.toObject ? item.toObject() : { ...item };

            if (newItem.children && newItem.children.length > 0) {
                newItem.children = filterMenuByRole(newItem.children, role);
            }
            return newItem;
        });
};

export const getCurrentUserMenu = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required',
            });
            return;
        }

        const userRole = user.role;

        // Fetch all menus that are accessible by this role
        // We fetch all and filter in memory to handle children filtering properly
        // Or we can just fetch all roots and filter.
        // Since my seed data has roots with children arrays, I need to fetch roots.
        // My seed data structure: Roots have 'roles'. Children inside roots have 'roles'.

        // Find roots where this role is allowed
        const rootMenus = await Menu.find({ roles: userRole }).sort({ order: 1 });

        // Recursively filter children
        const filteredMenu = filterMenuByRole(rootMenus, userRole);

        res.json({
            success: true,
            data: filteredMenu,
        });
    } catch (error) {
        console.error('Error fetching menu:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};
