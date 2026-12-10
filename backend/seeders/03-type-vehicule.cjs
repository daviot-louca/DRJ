'use strict';

const TYPES = ['Camion benne', 'Camion plateau', 'Fourgon', 'Utilitaire léger', 'Véhicule de service'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'types_vehicule',
      TYPES.map((nom) => ({ nom, created_at: now, updated_at: now }))
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('types_vehicule', { nom: TYPES });
  },
};
