import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const TypeVehicule = sequelize.define(
    'TypeVehicule',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      nom: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    },
    { tableName: 'types_vehicule' }
  );

  TypeVehicule.associate = ({ Vehicule }) => {
    TypeVehicule.hasMany(Vehicule, { foreignKey: 'type_vehicule_id', as: 'vehicules' });
  };

  return TypeVehicule;
};
