import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(100), allowNull: false },
      prenom: { type: DataTypes.STRING(100), allowNull: false },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        set(value) {
          this.setDataValue('email', String(value).trim().toLowerCase());
        },
      },
      password_hash: { type: DataTypes.STRING(255), allowNull: false },
      role_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      must_change_password: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      failed_login_attempts: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      locked_until: { type: DataTypes.DATE, allowNull: true },
      token_version: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      last_login_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: 'users',
      // Le hash et les champs de sécurité ne sortent jamais par défaut
      defaultScope: {
        attributes: {
          exclude: ['password_hash', 'failed_login_attempts', 'locked_until', 'token_version'],
        },
      },
      scopes: {
        withSecrets: { attributes: { include: ['password_hash', 'failed_login_attempts', 'locked_until', 'token_version'] } },
      },
    }
  );

  User.associate = ({ Role }) => {
    User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
  };

  return User;
};
