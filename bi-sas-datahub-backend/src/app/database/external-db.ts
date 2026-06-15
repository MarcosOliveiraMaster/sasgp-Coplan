import knex from 'knex';
import dotenv from 'dotenv';

dotenv.config();

const externalDB = knex({
  client: 'mysql2',
  connection: {
    uri: process.env.EXTERNAL_DB_URL
  },
  pool: { min: 0, max: 7 },
});

export { externalDB };
