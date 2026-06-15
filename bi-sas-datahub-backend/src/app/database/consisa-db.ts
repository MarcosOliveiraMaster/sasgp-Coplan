import dotenv from 'dotenv';
import Firebird from 'node-firebird';

dotenv.config();
const { CONSISA_DB_HOST, CONSISA_DB_PORT, CONSISA_DB_PATH, CONSISA_DB_USER, CONSISA_DB_PASSWORD } = process.env;

const dbConfig: Firebird.Options = {
  host: CONSISA_DB_HOST,
  port: Number(CONSISA_DB_PORT),
  database: CONSISA_DB_PATH,
  user: CONSISA_DB_USER,
  password: CONSISA_DB_PASSWORD,
  encoding: 'UTF8',
};

const pool = Firebird.pool(30, dbConfig);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const consisaDbQuery = (query: string, params: Array<any>) => {
  return new Promise((resolve, reject) => {
    pool.get((err, db) => {
      if (err) {
        reject(err.message);
      }

      db.query(query, params, (err, result) => {
        if (err) {
          db.detach();
          reject(err.message);
        }

        resolve(result);
        db.detach();
      });
    });
  });
};

export { consisaDbQuery };
