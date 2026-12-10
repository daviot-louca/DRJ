import { z } from 'zod';

// bcrypt ignore tout ce qui dépasse 72 octets : on refuse plutôt que de tronquer en silence
export const passwordSchema = z
  .string()
  .min(12, 'Le mot de passe doit faire au moins 12 caractères')
  .refine((v) => Buffer.byteLength(v, 'utf8') <= 72, 'Le mot de passe est trop long (72 octets max)')
  .refine((v) => /[a-z]/.test(v), 'Le mot de passe doit contenir une minuscule')
  .refine((v) => /[A-Z]/.test(v), 'Le mot de passe doit contenir une majuscule')
  .refine((v) => /\d/.test(v), 'Le mot de passe doit contenir un chiffre');

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Email invalide').max(255));

export const loginSchema = z.strictObject({
  email: emailSchema,
  // Pas de règle de complexité au login : on ne révèle rien de la politique
  password: z.string().min(1, 'Mot de passe requis').max(200),
});

export const changePasswordSchema = z
  .strictObject({
    currentPassword: z.string().min(1).max(200),
    newPassword: passwordSchema,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "Le nouveau mot de passe doit être différent de l'ancien",
    path: ['newPassword'],
  });
