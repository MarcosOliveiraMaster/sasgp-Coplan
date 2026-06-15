import knex from 'knex';
import dotenv from 'dotenv';

dotenv.config();
const { CLIENTE_MAIS_DB_HOST, CLIENTE_MAIS_DB_PORT, CLIENTE_MAIS_DB_USER, CLIENTE_MAIS_DB_PASSWORD, CLIENTE_MAIS_DB } = process.env;

const clienteMaisDB = knex({
  client: 'postgresql',
  connection: {
    host: CLIENTE_MAIS_DB_HOST,
    port: Number(CLIENTE_MAIS_DB_PORT) ?? 5432,
    user: CLIENTE_MAIS_DB_USER,
    password: CLIENTE_MAIS_DB_PASSWORD,
    database: CLIENTE_MAIS_DB,
  },
  pool: { min: 0, max: 30 },
});

export { clienteMaisDB };
