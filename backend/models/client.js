import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Client = sequelize.define(
    'Client',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(100), allowNull: false },
      prenom: { type: DataTypes.STRING(100), allowNull: false },
    },
    { tableName: 'clients' }
  );

  Client.associate = ({ Rapport }) => {
    Client.hasMany(Rapport, { foreignKey: 'id_client', as: 'rapports' });
  };

  return Client;
};
