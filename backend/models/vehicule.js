import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Vehicule = sequelize.define(
    'Vehicule',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(100), allowNull: false },
      immatriculation: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        // Format normalisé : majuscules, sans espaces (ex. AB-123-CD)
        set(value) {
          this.setDataValue('immatriculation', String(value).replace(/\s+/g, '').toUpperCase());
        },
      },
      type_vehicule_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    },
    { tableName: 'vehicules' }
  );

  Vehicule.associate = ({ TypeVehicule, Rapport }) => {
    Vehicule.belongsTo(TypeVehicule, { foreignKey: 'type_vehicule_id', as: 'type' });
    Vehicule.hasMany(Rapport, { foreignKey: 'id_vehicule', as: 'rapports' });
  };

  return Vehicule;
};
