import 'dotenv/config';

const base = {
  url: process.env.DATABASE_URL,
  dialect: 'mysql',
  logging: false,
  define: {
    underscored: true,
    timestamps: true,
  },
  migrationStorageTableName: 'sequelize_meta',
  seederStorage: 'sequelize',
  seederStorageTableName: 'sequelize_data',
};

export default {
  development: { ...base, logging: console.log },
  test: { ...base },
  production: { ...base },
};
