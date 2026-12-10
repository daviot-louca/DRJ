import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as controller from './auth.controller.js';
import { validate } from '../middlewares/verification.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { loginSchema, changePasswordSchema } from './auth.schema.js';

const router = Router();

// Limite par IP, en plus du verrouillage par compte dans auth.service
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: 'Trop de tentatives de connexion, réessayez dans 15 minutes' },
});

router.post('/login', loginLimiter, validate({ body: loginSchema }), controller.login);
router.post('/logout', controller.logout);
router.get('/me', authenticate, controller.me);
router.patch('/password', authenticate, validate({ body: changePasswordSchema }), controller.changePassword);

export default router;
