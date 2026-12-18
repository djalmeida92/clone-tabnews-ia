import { Client } from "pg";

// DATABASE_URL (e.g. Neon) takes priority; otherwise use the separate POSTGRES_* envs.
export function getConnectionConfig() {
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

function getClient() {
  return new Client(getConnectionConfig());
}

async function query(queryObject) {
  const client = getClient();

  try {
    await client.connect();
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
