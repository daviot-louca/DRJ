import { User, Role } from '../../models/index.js';
import { AppError } from './error.middleware.js';
import { verifyToken, AUTH_COOKIE } from '../authentification/auth.service.js';

/**
 * Vérifie le JWT (cookie httpOnly), puis l'état actuel de l'utilisateur en base :
 * compte actif + token_version identique (révocation après logout / changement de mot de passe / désactivation).
 */
export const authenticate = async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) throw new AppError(401, 'Non authentifié');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError(401, 'Session invalide ou expirée');
  }

  const user = await User.scope('withSecrets').findByPk(payload.sub, {
    include: [{ model: Role, as: 'role', attributes: ['nom'] }],
  });

  if (!user || !user.is_active || user.token_version !== payload.tv) {
    throw new AppError(401, 'Session invalide ou expirée');
  }

  req.user = {
    id: user.id,
    email: user.email,
    nom: user.nom,
    prenom: user.prenom,
    role: user.role.nom,
    must_change_password: user.must_change_password,
  };
  next();
};

/** Bloque l'accès tant que le mot de passe provisoire n'a pas été changé. */
export const requirePasswordChanged = (req, res, next) => {
  if (req.user?.must_change_password) {
    throw new AppError(403, 'Vous devez changer votre mot de passe avant de continuer');
  }
  next();
};
