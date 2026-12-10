import { Router } from 'express';
import * as controller from './user.controller.js';
import { validate } from '../../middlewares/verification.middleware.js';
import { idParamSchema, createUserSchema, updateUserSchema, resetPasswordSchema } from './user.schema.js';

const router = Router();

router.get('/', controller.list);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.post('/', validate({ body: createUserSchema }), controller.create);
router.patch('/:id', validate({ params: idParamSchema, body: updateUserSchema }), controller.update);
router.put('/:id/password', validate({ params: idParamSchema, body: resetPasswordSchema }), controller.resetPassword);
router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

export default router;
