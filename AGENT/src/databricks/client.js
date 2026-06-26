import { DBSQLClient } from '@databricks/sql';
import { config } from '../config.js';
export async function withDatabricksSession(fn) {
  const { host, path, token } = config.databricks;

  if (!host || !path || !token) {
    throw new Error('Variables Databricks manquantes. Complete le fichier .env.');
  }

  const client = new DBSQLClient();
  await client.connect({ host, path, token });

  const session = await client.openSession();

  try {
    return await fn(session);
  } finally {
    await session.close();
    await client.close();
  }
}
export async function runQuery(session, sql) {
  const operation = await session.executeStatement(sql, { runAsync: true });
  const rows = await operation.fetchAll();
  await operation.close();

  return rows;
}
