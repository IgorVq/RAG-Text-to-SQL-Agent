import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
function qualifyTable(table) {
  const catalog = process.env.DATABRICKS_CATALOG?.trim();
  const schema = process.env.DATABRICKS_SCHEMA_DATAMART || 'datamart';
  const prefix = catalog ? `${catalog}.${schema}` : schema;

  return `${prefix}.${table}`;
}

const allowedTables = (process.env.ALLOWED_TABLES || 'dm_ventes_commercial,dm_marketing_client,dm_logistique_stock')
  .split(',')
  .map((table) => table.trim())
  .filter(Boolean);

export const config = {
  root,
  dataDir: path.join(root, 'data'),
  indexPath: path.join(root, 'data', 'index.json'),
  chunksPath: path.join(root, 'data', 'chunks.json'),
  schemaPath: path.join(root, 'data', 'schema.json'),
  datamartDir: path.resolve(root, '..', 'donnees', '04_datamarts'),
  databricks: {
    host: process.env.DATABRICKS_HOST,
    path: process.env.DATABRICKS_HTTP_PATH,
    token: process.env.DATABRICKS_TOKEN,
    allowedTables: allowedTables.map(qualifyTable)
  },
  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    chatModel: process.env.OLLAMA_CHAT_MODEL || 'mistral',
    embedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text'
  },
  rag: {
    topK: Number(process.env.RAG_TOP_K) || 5,
    chunkSize: 800
  },
  sql: {
    maxRows: Number(process.env.SQL_MAX_ROWS) || 500
  }
};

