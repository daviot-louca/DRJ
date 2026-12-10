'use strict';

/*
 * Données de démonstration (clients, véhicules, employé, rapports, historique).
 * Ignoré en production. Mot de passe de l'employé démo : DEMO_USER_PASSWORD (.env)
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');

const DEMO_EMAIL = 'employe.demo@drj.local';
const RAPPORT_PREFIX = 'DEMO-';

const CLIENTS = [
  { nom: 'Martin', prenom: 'Julie' },
  { nom: 'Bernard', prenom: 'Thomas' },
  { nom: 'Petit', prenom: 'Sophie' },
];

const VEHICULES = [
  { nom: 'Benne 1', immatriculation: 'AB-123-CD', type: 'Camion benne' },
  { nom: 'Fourgon 1', immatriculation: 'EF-456-GH', type: 'Fourgon' },
  { nom: 'Utilitaire 1', immatriculation: 'IJ-789-KL', type: 'Utilitaire léger' },
];

const isProd = () => process.env.NODE_ENV === 'production';

// Date à J-n, heure h:m
const at = (daysAgo, h, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d;
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    if (isProd()) return;

    const { DEMO_USER_PASSWORD } = process.env;
    if (!DEMO_USER_PASSWORD || DEMO_USER_PASSWORD.length < 12) {
      throw new Error('DEMO_USER_PASSWORD (12 caractères min.) doit être défini dans .env');
    }

    const now = new Date();
    const transaction = await queryInterface.sequelize.transaction();

    // Les SELECT doivent passer par la transaction pour voir les lignes insérées avant le commit
    const select = async (sql, replacements) =>
      (await queryInterface.sequelize.query(sql, { replacements, transaction }))[0];

    try {
      const opts = { transaction };

      // Employé démo
      const [role] = await select("SELECT id FROM roles WHERE nom = 'user' LIMIT 1");
      if (!role) throw new Error("Rôle 'user' introuvable : lancer d'abord le seeder 01-roles");
      await queryInterface.bulkInsert(
        'users',
        [
          {
            nom: 'Durand',
            prenom: 'Lucas',
            email: DEMO_EMAIL,
            password_hash: await bcrypt.hash(DEMO_USER_PASSWORD, 12),
            role_id: role.id,
            is_active: true,
            must_change_password: false,
            created_at: now,
            updated_at: now,
          },
        ],
        opts
      );

      // Clients
      await queryInterface.bulkInsert(
        'clients',
        CLIENTS.map((c) => ({ ...c, created_at: now, updated_at: now })),
        opts
      );

      // Véhicules
      const types = await select('SELECT id, nom FROM types_vehicule');
      const typeId = (nom) => {
        const t = types.find((x) => x.nom === nom);
        if (!t) throw new Error(`Type de véhicule '${nom}' introuvable : lancer d'abord le seeder 03-type-vehicule`);
        return t.id;
      };
      await queryInterface.bulkInsert(
        'vehicules',
        VEHICULES.map((v) => ({
          nom: v.nom,
          immatriculation: v.immatriculation,
          type_vehicule_id: typeId(v.type),
          created_at: now,
          updated_at: now,
        })),
        opts
      );

      // Récupération des ids
      const [user] = await select('SELECT id FROM users WHERE email = ? LIMIT 1', [DEMO_EMAIL]);
      const [admin] = await select(
        "SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id WHERE r.nom = 'admin' ORDER BY u.id LIMIT 1"
      );
      const clients = await select('SELECT id FROM clients WHERE (nom, prenom) IN (?) ORDER BY id', [
        CLIENTS.map((c) => [c.nom, c.prenom]),
      ]);
      const vehicules = await select('SELECT id FROM vehicules WHERE immatriculation IN (?) ORDER BY id', [
        VEHICULES.map((v) => v.immatriculation),
      ]);
      const taches = await select('SELECT id FROM taches ORDER BY id');
      if (!taches.length) throw new Error("Aucune tâche : lancer d'abord le seeder 04-taches");

      // Rapports (un par jour sur 5 jours)
      const rapports = Array.from({ length: 5 }, (_, i) => ({
        numero_de_rapport: `${RAPPORT_PREFIX}${String(i + 1).padStart(4, '0')}`,
        id_client: clients[i % clients.length].id,
        id_vehicule: vehicules[i % vehicules.length].id,
        id_user: user.id,
        debut_matin: at(5 - i, 8),
        fin_matin: at(5 - i, 12),
        debut_apres_midi: at(5 - i, 13, 30),
        fin_apres_midi: at(5 - i, 17),
        pause_dejeuner: i % 2 === 0,
        created_at: now,
        updated_at: now,
      }));
      await queryInterface.bulkInsert('rapports', rapports, opts);

      const rapportRows = await select('SELECT id FROM rapports WHERE numero_de_rapport LIKE ? ORDER BY id', [
        `${RAPPORT_PREFIX}%`,
      ]);

      // Lignes de tâches : 2 par rapport
      const lignes = rapportRows.flatMap((r, i) => [
        {
          id_rapport: r.id,
          id_tache: taches[i % taches.length].id,
          poids_kg: 150 + i * 75,
          camion_utilise: true,
          commentaire: 'Accès facile',
          created_at: now,
          updated_at: now,
        },
        {
          id_rapport: r.id,
          id_tache: taches[(i + 1) % taches.length].id,
          poids_kg: 40 + i * 10,
          camion_utilise: false,
          commentaire: null,
          created_at: now,
          updated_at: now,
        },
      ]);
      await queryInterface.bulkInsert('rapport_taches', lignes, opts);

      // Historique : création par l'employé, + consultation par l'admin si présent
      const historiques = rapportRows.flatMap((r) => [
        { id_rapport: r.id, id_user: user.id, created_at: now, updated_at: now },
        ...(admin ? [{ id_rapport: r.id, id_user: admin.id, created_at: now, updated_at: now }] : []),
      ]);
      await queryInterface.bulkInsert('historiques', historiques, opts);

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface) {
    if (isProd()) return;

    const { sequelize } = queryInterface;
    const transaction = await sequelize.transaction();
    try {
      const opts = { transaction, replacements: [`${RAPPORT_PREFIX}%`] };
      const sub = 'SELECT id FROM rapports WHERE numero_de_rapport LIKE ?';
      await sequelize.query(`DELETE FROM historiques WHERE id_rapport IN (${sub})`, opts);
      await sequelize.query(`DELETE FROM rapport_taches WHERE id_rapport IN (${sub})`, opts);
      await sequelize.query('DELETE FROM rapports WHERE numero_de_rapport LIKE ?', opts);

      await queryInterface.bulkDelete('vehicules', { immatriculation: VEHICULES.map((v) => v.immatriculation) }, { transaction });
      for (const c of CLIENTS) {
        await queryInterface.bulkDelete('clients', c, { transaction });
      }
      await queryInterface.bulkDelete('users', { email: DEMO_EMAIL }, { transaction });

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },
};
