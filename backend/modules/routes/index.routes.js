import { Router } from 'express';
import authRoutes from '../authentification/auth.route.js';
import adminRoutes from './admin.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/', userRoutes);

export default router;
