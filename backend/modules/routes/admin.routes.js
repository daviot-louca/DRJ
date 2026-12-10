import { Router } from 'express';
import { authenticate, requirePasswordChanged } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/permission.middleware.js';
import { ROLES } from '../../models/roles.js';
import userRoutes from '../admin/users/user.route.js';
import roleRoutes from '../admin/roles/role.route.js';

const router = Router();

// Toutes les routes /api/admin/* : connecté + mot de passe changé + rôle admin
router.use(authenticate, requirePasswordChanged, requireRole(ROLES.ADMIN));

router.use('/users', userRoutes);
router.use('/roles', roleRoutes);
// TODO : router.use('/clients', clientRoutes); etc.

export default router;
