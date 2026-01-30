import { Router } from 'express';
import authRoutes from './auth.routes';
import menuRoutes from './menu.routes';

const router: Router = Router();

// Health check
router.get('/health', (_req, res) => {
    res.json({ success: true, message: 'API is running' });
});

// API routes
router.use('/auth', authRoutes);
router.use('/menus', menuRoutes);

export default router;
