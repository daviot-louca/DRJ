import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Historique = sequelize.define(
    'Historique',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      id_rapport: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      id_user: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    },
    { tableName: 'historiques' }
  );

  Historique.associate = ({ Rapport, User }) => {
    Historique.belongsTo(Rapport, { foreignKey: 'id_rapport', as: 'rapport' });
    Historique.belongsTo(User, { foreignKey: 'id_user', as: 'user' });
  };

  return Historique;
};
