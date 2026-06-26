import fs from 'node:fs/promises';
import { config } from '../config.js';
export async function loadSchemaCatalog() {
  const raw = await fs.readFile(config.schemaPath, 'utf8');
  const tables = JSON.parse(raw);

  return tables
    .map((table) => {
      const columns = table.columns
        .map((column) => `  - ${column.name} (${column.type})`)
        .join('\n');

      return `TABLE ${table.name}\n${columns}`;
    })
    .join('\n\n');
}
