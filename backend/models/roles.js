import { DataTypes } from 'sequelize';

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

export default (sequelize) => {
  const Role = sequelize.define(
    'Role',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    },
    { tableName: 'roles' }
  );

  Role.associate = ({ User }) => {
    Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
  };

  return Role;
};
