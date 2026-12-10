'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('rapports', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      numero_de_rapport: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      id_client: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'clients', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      id_vehicule: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'vehicules', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      id_user: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      debut_matin: { type: Sequelize.DATE, allowNull: false },
      fin_matin: { type: Sequelize.DATE, allowNull: false },
      debut_apres_midi: { type: Sequelize.DATE, allowNull: false },
      fin_apres_midi: { type: Sequelize.DATE, allowNull: false },
      pause_dejeuner: { type: Sequelize.BOOLEAN, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('rapports', ['id_client']);
    await queryInterface.addIndex('rapports', ['id_vehicule']);
    await queryInterface.addIndex('rapports', ['id_user']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('rapports');
  },
};
