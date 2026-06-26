import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../src/config.js';
import { withDatabricksSession, runQuery } from '../src/databricks/client.js';
async function describeTable(session, tableName) {
  const rows = await runQuery(session, `DESCRIBE TABLE ${tableName}`);

  return {
    name: tableName,
    columns: rows
      .filter((row) => row.col_name && !row.col_name.startsWith('#'))
      .map((row) => ({
        name: row.col_name,
        type: row.data_type,
        comment: row.comment || ''
      }))
  };
}
async function main() {
  await fs.mkdir(path.dirname(config.schemaPath), { recursive: true });

  const tables = await withDatabricksSession(async (session) => {
    const result = [];

    for (const table of config.databricks.allowedTables) {
      try {
        const schema = await describeTable(session, table);
        result.push(schema);
        console.log(`OK   ${table}`);
      } catch (error) {
        console.warn(`SKIP ${table} - ${error.message}`);
      }
    }

    return result;
  });

  await fs.writeFile(config.schemaPath, JSON.stringify(tables, null, 2), 'utf8');
  console.log(`\nSchema sauvegarde : ${config.schemaPath}`);
  console.log(`${tables.length} table(s) disponible(s)`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
