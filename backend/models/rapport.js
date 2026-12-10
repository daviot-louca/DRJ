import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Rapport = sequelize.define(
    'Rapport',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      numero_de_rapport: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      id_client: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      id_vehicule: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      id_user: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      debut_matin: { type: DataTypes.DATE, allowNull: false },
      fin_matin: { type: DataTypes.DATE, allowNull: false },
      debut_apres_midi: { type: DataTypes.DATE, allowNull: false },
      fin_apres_midi: { type: DataTypes.DATE, allowNull: false },
      pause_dejeuner: { type: DataTypes.BOOLEAN, allowNull: false },
    },
    {
      tableName: 'rapports',
      validate: {
        horairesCoherents() {
          const ordre = [this.debut_matin, this.fin_matin, this.debut_apres_midi, this.fin_apres_midi];
          if (ordre.some((d) => !d)) return;
          for (let i = 1; i < ordre.length; i += 1) {
            if (new Date(ordre[i]) < new Date(ordre[i - 1])) {
              throw new Error('Les horaires doivent être dans l\'ordre : début matin ≤ fin matin ≤ début après-midi ≤ fin après-midi');
            }
          }
        },
      },
    }
  );

  Rapport.associate = ({ Client, Vehicule, User, Tache, RapportTache, Historique }) => {
    Rapport.belongsTo(Client, { foreignKey: 'id_client', as: 'client' });
    Rapport.belongsTo(Vehicule, { foreignKey: 'id_vehicule', as: 'vehicule' });
    Rapport.belongsTo(User, { foreignKey: 'id_user', as: 'auteur' });
    Rapport.hasMany(RapportTache, { foreignKey: 'id_rapport', as: 'lignes' });
    Rapport.belongsToMany(Tache, {
      through: RapportTache,
      foreignKey: 'id_rapport',
      otherKey: 'id_tache',
      as: 'taches',
    });
    Rapport.hasMany(Historique, { foreignKey: 'id_rapport', as: 'historiques' });
  };

  return Rapport;
};
