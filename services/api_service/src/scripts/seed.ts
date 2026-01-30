import mongoose from 'mongoose';
import { config } from '../config';
import { Role } from '../models/Role.model';
import { Menu } from '../models/Menu.model';

const rolesData = [
    {
        code: 'admin',
        name: 'Administrator',
        permissions: ['all'],
    },
    {
        code: 'manager',
        name: 'Store Manager',
        permissions: ['products:manage', 'orders:manage', 'customers:read', 'reports:view'],
    },
    {
        code: 'editor',
        name: 'Content Editor',
        permissions: ['products:manage', 'categories:manage'],
    },
    {
        code: 'support',
        name: 'Customer Support',
        permissions: ['orders:read', 'orders:update', 'customers:manage'],
    },
];

const menuData = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        icon: 'LayoutDashboard',
        path: '/dashboard',
        order: 1,
        roles: ['admin', 'manager', 'editor', 'support', 'customer'],
    },
    {
        key: 'catalog',
        label: 'Catalog',
        icon: 'ShoppingBasket',
        order: 2,
        roles: ['admin', 'manager', 'editor', 'customer'],
        children: [
            {
                key: 'products',
                label: 'Products',
                path: '/catalog/products',
                roles: ['admin', 'manager', 'editor', 'customer'],
            },
            {
                key: 'categories',
                label: 'Categories',
                path: '/catalog/categories',
                roles: ['admin', 'manager', 'editor'],
            },
            {
                key: 'attributes',
                label: 'Attributes',
                path: '/catalog/attributes',
                roles: ['admin', 'manager'],
            },
        ],
    },
    {
        key: 'sales',
        label: 'Sales',
        icon: 'ShoppingCart',
        order: 3,
        roles: ['admin', 'manager', 'support'],
        children: [
            {
                key: 'orders',
                label: 'Orders',
                path: '/sales/orders',
                roles: ['admin', 'manager', 'support'],
            },
            {
                key: 'shipments',
                label: 'Shipments',
                path: '/sales/shipments',
                roles: ['admin', 'manager', 'support'],
            },
            {
                key: 'invoices',
                label: 'Invoices',
                path: '/sales/invoices',
                roles: ['admin', 'manager'],
            },
        ],
    },
    {
        key: 'customers',
        label: 'Customers',
        icon: 'Users',
        path: '/customers',
        order: 4,
        roles: ['admin', 'manager', 'support'],
    },
    {
        key: 'system',
        label: 'System',
        icon: 'Settings',
        order: 99,
        roles: ['admin'],
        children: [
            {
                key: 'users',
                label: 'User Management',
                path: '/system/users',
                roles: ['admin'],
            },
            {
                key: 'roles',
                label: 'Roles & Permissions',
                path: '/system/roles',
                roles: ['admin'],
            },
            {
                key: 'settings',
                label: 'Settings',
                path: '/system/settings',
                roles: ['admin'],
            },
        ],
    },
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(config.mongodb.uri);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Role.deleteMany({});
        await Menu.deleteMany({});
        console.log('🗑️  Cleared existing Roles and Menus');

        // Insert Roles
        await Role.insertMany(rolesData);
        console.log('✨ Roles seeded successfully');

        // Insert Menus
        await Menu.insertMany(menuData);
        console.log('✨ Menus seeded successfully');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
