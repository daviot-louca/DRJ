import { Sequelize } from 'sequelize';
import config from '../database/config.js';
import defineRole from './roles.js';
import defineUser from './user.js';
import defineTypeVehicule from './typeVehicule.js';
import defineClient from './client.js';
import defineVehicule from './vehicule.js';
import defineTache from './tache.js';
import defineRapport from './rapport.js';
import defineRapportTache from './rapportTache.js';
import defineHistorique from './historique.js';

const env = process.env.NODE_ENV || 'development';
const { url, ...options } = config[env];

export const sequelize = new Sequelize(url, options);

export const Role = defineRole(sequelize);
export const User = defineUser(sequelize);
export const TypeVehicule = defineTypeVehicule(sequelize);
export const Client = defineClient(sequelize);
export const Vehicule = defineVehicule(sequelize);
export const Tache = defineTache(sequelize);
export const Rapport = defineRapport(sequelize);
export const RapportTache = defineRapportTache(sequelize);
export const Historique = defineHistorique(sequelize);

const db = { Role, User, TypeVehicule, Client, Vehicule, Tache, Rapport, RapportTache, Historique };

Object.values(db).forEach((model) => {
  if (typeof model.associate === 'function') model.associate(db);
});

export default db;
