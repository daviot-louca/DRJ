import 'dotenv/config';
import app from './app.js';
import { sequelize } from './models/index.js';

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET', 'CORS_ORIGIN'];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET trop court (32 caractères minimum, 64 recommandés).');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;

try {
  await sequelize.authenticate();
  app.listen(PORT, () => console.log(`API démarrée sur le port ${PORT}`));
} catch (err) {
  console.error('Connexion à la base impossible :', err.message);
  process.exit(1);
}
