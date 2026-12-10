import { User, Role } from '../../../models/index.js';
import { AppError } from '../../middlewares/error.middleware.js';
import { hashPassword } from '../../authentification/auth.service.js';

const includeRole = [{ model: Role, as: 'role', attributes: ['id', 'nom'] }];

const assertRoleExists = async (roleId) => {
  if (!(await Role.findByPk(roleId))) throw new AppError(400, 'Rôle inexistant');
};

const findOrFail = async (id) => {
  const user = await User.findByPk(id, { include: includeRole });
  if (!user) throw new AppError(404, 'Utilisateur introuvable');
  return user;
};

export const list = () => User.findAll({ include: includeRole, order: [['nom', 'ASC'], ['prenom', 'ASC']] });

export const getById = (id) => findOrFail(id);

export const create = async ({ password, ...data }) => {
  await assertRoleExists(data.role_id);
  const user = await User.create({
    ...data,
    password_hash: await hashPassword(password),
    // Mot de passe provisoire donné par l'admin : l'utilisateur doit le changer
    must_change_password: true,
  });
  return findOrFail(user.id);
};

export const update = async (id, data, currentUserId) => {
  const user = await findOrFail(id);

  if (id === currentUserId && (data.is_active === false || (data.role_id && data.role_id !== user.role_id))) {
    throw new AppError(400, 'Vous ne pouvez pas désactiver ou changer le rôle de votre propre compte');
  }
  if (data.role_id) await assertRoleExists(data.role_id);

  const revokeSessions = data.is_active === false || (data.role_id && data.role_id !== user.role_id);
  await user.update(data);
  if (revokeSessions) await User.increment('token_version', { where: { id } });
  return findOrFail(id);
};

export const resetPassword = async (id, { password }) => {
  await findOrFail(id);
  await User.update(
    {
      password_hash: await hashPassword(password),
      must_change_password: true,
      failed_login_attempts: 0,
      locked_until: null,
    },
    { where: { id } }
  );
  await User.increment('token_version', { where: { id } });
};

export const remove = async (id, currentUserId) => {
  if (id === currentUserId) throw new AppError(400, 'Vous ne pouvez pas supprimer votre propre compte');
  const user = await findOrFail(id);
  await user.destroy();
};

