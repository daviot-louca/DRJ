import { z } from 'zod';
import { passwordSchema, emailSchema } from '../../authentification/auth.schema.js';

const nameSchema = z.string().trim().min(1).max(100);

export const idParamSchema = z.strictObject({
  id: z.coerce.number().int().positive(),
});

export const createUserSchema = z.strictObject({
  nom: nameSchema,
  prenom: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role_id: z.number().int().positive(),
});

export const updateUserSchema = z
  .strictObject({
    nom: nameSchema,
    prenom: nameSchema,
    email: emailSchema,
    role_id: z.number().int().positive(),
    is_active: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, 'Aucune donnée à modifier');

export const resetPasswordSchema = z.strictObject({
  password: passwordSchema,
});
