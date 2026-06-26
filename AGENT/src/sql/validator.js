import { config } from '../config.js';

const forbidden = /\b(INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE|MERGE|GRANT|REVOKE|CALL|EXEC)\b/i;
export function validateSql(sql) {
  const trimmed = sql.trim();

  if (!trimmed) {
    throw new Error('Requete SQL vide.');
  }

  if (!/^\s*SELECT\b/i.test(trimmed)) {
    throw new Error('Seules les requetes SELECT sont autorisees.');
  }

  if (forbidden.test(trimmed)) {
    throw new Error('Mot-cle SQL interdit detecte.');
  }

  if (trimmed.includes(';')) {
    throw new Error('Une seule instruction SQL est autorisee, sans point-virgule.');
  }

  validateTables(trimmed);

  return enforceLimit(trimmed);
}
function validateTables(sql) {
  const allowed = config.databricks.allowedTables.map((table) => table.toLowerCase());
  const referenced = [...sql.matchAll(/\b(?:FROM|JOIN)\s+([a-zA-Z0-9_.]+)/gi)]
    .map((match) => match[1].toLowerCase());

  for (const table of referenced) {
    const tableShortName = table.split('.').at(-1);
    const isAllowed = allowed.some((allowedTable) => {
      return allowedTable === table || allowedTable.endsWith(`.${tableShortName}`);
    });

    if (!isAllowed) {
      throw new Error(`Table non autorisee : ${table}`);
    }
  }
}
function enforceLimit(sql) {
  if (/\bLIMIT\s+\d+/i.test(sql)) {
    return sql;
  }

  return `${sql}\nLIMIT ${config.sql.maxRows}`;
}
