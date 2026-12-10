'use strict';

require('dotenv').config();
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOM = 'Admin', ADMIN_PRENOM = 'DRJ' } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans .env');
    }
    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('ADMIN_PASSWORD doit faire au moins 12 caractères');
    }

    const [roles] = await queryInterface.sequelize.query("SELECT id FROM roles WHERE nom = 'admin' LIMIT 1");
    if (!roles.length) throw new Error("Rôle 'admin' introuvable : lancer d'abord le seeder 01-roles");

    const now = new Date();
    await queryInterface.bulkInsert('users', [
      {
        nom: ADMIN_NOM,
        prenom: ADMIN_PRENOM,
        email: ADMIN_EMAIL.trim().toLowerCase(),
        password_hash: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role_id: roles[0].id,
        is_active: true,
        // L'admin devra changer le mot de passe du .env à la première connexion
        must_change_password: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase() });
  },
};
