import { config } from '../config';

const API_URL = `http://localhost:${config.port || 5000}/api`;

const testMenu = async () => {
    try {
        console.log('🧪 Testing Menu API...');

        // 1. Signup a test user
        const email = `testuser_${Date.now()}@example.com`;
        const password = 'Password123!';

        console.log(`👤 Creating user: ${email}`);

        const signupRes = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                password,
                firstName: 'Test',
                lastName: 'User',
                role: 'manager' // Requesting manager role (if allowed) or default customer
            })
        });

        interface ApiResponse {
            success: boolean;
            data?: any;
            error?: string;
        }

        const signupData = await signupRes.json() as ApiResponse;

        if (!signupData.success) {
            console.error('❌ Signup failed:', signupData);
            // Try login if user exists? But email is unique.
            // If role assignment fails (e.g. strict boolean), we might get a customer role.
        }

        const token = signupData.data?.accessToken;
        if (!token) {
            throw new Error('No token received');
        }
        console.log('✅ Signup successful, token received');

        // 2. Fetch Menu
        console.log('📂 Fetching menu...');
        const menuRes = await fetch(`${API_URL}/menus/my-menu`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const menuData = await menuRes.json() as ApiResponse;

        if (menuData.success) {
            console.log('✅ Menu fetched successfully!');
            console.log(JSON.stringify(menuData.data, null, 2));
        } else {
            console.error('❌ Failed to fetch menu:', menuData);
        }

    } catch (error) {
        console.error('❌ Test failed:', error);
    }
};

testMenu();
