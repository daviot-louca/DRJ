import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Tache = sequelize.define(
    'Tache',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(100), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'taches' }
  );

  Tache.associate = ({ Rapport, RapportTache }) => {
    Tache.hasMany(RapportTache, { foreignKey: 'id_tache', as: 'lignes' });
    Tache.belongsToMany(Rapport, {
      through: RapportTache,
      foreignKey: 'id_tache',
      otherKey: 'id_rapport',
      as: 'rapports',
    });
  };

  return Tache;
};
