import { Router } from 'express';
import { authenticate, requirePasswordChanged } from '../middlewares/auth.middleware.js';

const router = Router();

// Toutes les routes /api/* utilisateur : connecté + mot de passe changé
router.use(authenticate, requirePasswordChanged);

// TODO : router.use('/taches', tacheRoutes); etc.

export default router;
