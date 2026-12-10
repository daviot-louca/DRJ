import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, Role } from '../../models/index.js';
import { AppError } from '../middlewares/error.middleware.js';

export const AUTH_COOKIE = 'access_token';
export const BCRYPT_ROUNDS = 12;

const JWT_OPTIONS = { algorithm: 'HS256', issuer: 'drj-api', audience: 'drj-app' };
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const INVALID_CREDENTIALS = 'Email ou mot de passe incorrect';

// Hash factice : on compare quand même quand l'email n'existe pas, pour un temps de réponse constant
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

export const signToken = (user) =>
  jwt.sign({ sub: String(user.id), tv: user.token_version }, process.env.JWT_SECRET, {
    ...JWT_OPTIONS,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

export const verifyToken = (token) => {
  const payload = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: [JWT_OPTIONS.algorithm],
    issuer: JWT_OPTIONS.issuer,
    audience: JWT_OPTIONS.audience,
  });
  return { ...payload, sub: Number(payload.sub) };
};

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api',
});

/** Options du cookie avec une durée de vie identique à celle du JWT. */
export const cookieOptionsFor = (token) => {
  const { exp } = jwt.decode(token);
  return { ...cookieOptions(), maxAge: exp * 1000 - Date.now() };
};

const toPublicUser = (user) => ({
  id: user.id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  role: user.role?.nom,
  must_change_password: user.must_change_password,
});

export const login = async ({ email, password }) => {
  const user = await User.scope('withSecrets').findOne({
    where: { email },
    include: [{ model: Role, as: 'role', attributes: ['nom'] }],
  });

  const passwordOk = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);

  if (!user || !user.is_active) throw new AppError(401, INVALID_CREDENTIALS);

  if (user.locked_until && user.locked_until > new Date()) {
    // Même message que pour un mauvais mot de passe : ne révèle pas l'existence du compte
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  if (!passwordOk) {
    const attempts = user.failed_login_attempts + 1;
    await user.update({
      failed_login_attempts: attempts >= MAX_FAILED_ATTEMPTS ? 0 : attempts,
      locked_until: attempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION_MS) : user.locked_until,
    });
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  await user.update({ failed_login_attempts: 0, locked_until: null, last_login_at: new Date() });

  return { token: signToken(user), user: toPublicUser(user) };
};

export const logout = async (token) => {
  if (!token) return;
  try {
    const { sub, tv } = verifyToken(token);
    // Invalide tous les jetons existants de l'utilisateur (si celui-ci est encore valide)
    await User.increment('token_version', { where: { id: sub, token_version: tv } });
  } catch {
    // Jeton expiré ou invalide : rien à révoquer, on efface juste le cookie
  }
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.scope('withSecrets').findByPk(userId, {
    include: [{ model: Role, as: 'role', attributes: ['nom'] }],
  });
  if (!user) throw new AppError(401, 'Non authentifié');

  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    throw new AppError(400, 'Mot de passe actuel incorrect');
  }

  await user.update({
    password_hash: await hashPassword(newPassword),
    must_change_password: false,
    token_version: user.token_version + 1,
  });

  return { token: signToken(user), user: toPublicUser(user) };
};
