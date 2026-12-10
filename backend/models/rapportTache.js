import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const RapportTache = sequelize.define(
    'RapportTache',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      id_rapport: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      id_tache: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      poids_kg: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0 } },
      camion_utilise: { type: DataTypes.BOOLEAN, allowNull: false },
      commentaire: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: 'rapport_taches' }
  );

  RapportTache.associate = ({ Rapport, Tache }) => {
    RapportTache.belongsTo(Rapport, { foreignKey: 'id_rapport', as: 'rapport' });
    RapportTache.belongsTo(Tache, { foreignKey: 'id_tache', as: 'tache' });
  };

  return RapportTache;
};
