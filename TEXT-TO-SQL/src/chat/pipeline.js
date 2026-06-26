import { loadSchemaCatalog } from '../schema/catalog.js';
import { generateSql } from '../sql/generator.js';
import { validateSql } from '../sql/validator.js';
import { executeSql } from '../sql/executor.js';
import { summarizeAnswer } from '../sql/answer.js';

let schemaCache = null;
async function getSchemaCatalog() {
  if (!schemaCache) {
    schemaCache = await loadSchemaCatalog();
  }

  return schemaCache;
}
export async function askDataQuestion(question) {
  const schemaCatalog = await getSchemaCatalog();
  const rawSql = await generateSql(question, schemaCatalog);
  const sql = validateSql(rawSql);
  const rows = await executeSql(sql);
  const answer = await summarizeAnswer(question, sql, rows);

  return {
    answer,
    sql,
    rowCount: rows.length,
    rows: rows.slice(0, 20)
  };
}
