'use strict';

const TACHES = [
  { nom: 'Débarras', description: 'Vidage complet ou partiel d\'un local' },
  { nom: 'Évacuation de déchets verts', description: 'Branches, tontes, feuilles' },
  { nom: 'Évacuation de gravats', description: 'Déchets de chantier inertes' },
  { nom: 'Encombrants', description: 'Mobilier et objets volumineux' },
  { nom: 'Transport en déchetterie', description: 'Dépôt des déchets triés en déchetterie' },
  { nom: 'Nettoyage', description: 'Nettoyage du site après intervention' },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'taches',
      TACHES.map((t) => ({ ...t, created_at: now, updated_at: now }))
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('taches', { nom: TACHES.map((t) => t.nom) });
  },
};
