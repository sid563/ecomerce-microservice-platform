import { Router } from 'express';
import { getCurrentUserMenu } from '../controllers/menu.controller';
import { authenticate } from '../middleware/auth.middleware';

const router: Router = Router();

// Get the menu for the current authenticated user
router.get('/my-menu', authenticate, getCurrentUserMenu);

export default router;
