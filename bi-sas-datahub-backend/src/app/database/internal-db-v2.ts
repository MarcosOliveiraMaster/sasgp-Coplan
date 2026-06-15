import knex from 'knex';
import dotenv from 'dotenv';

dotenv.config();
const { INTERNAL_BD_HOST, INTERNAL_BD_PORT, INTERNAL_BD_USER, INTERNAL_BD_PASSWORD, INTERNAL_BD_NAME } = process.env;

const internalDB_v2 = knex({
  client: 'postgresql',

  connection: {
    host: INTERNAL_BD_HOST,
    port: Number(INTERNAL_BD_PORT),
    user: INTERNAL_BD_USER,
    password: INTERNAL_BD_PASSWORD,
    database: INTERNAL_BD_NAME,
  },

  pool: { min: 0, max: 30 },
});

export { internalDB_v2 };
