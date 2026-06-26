import { chat } from '../chat/llm.js';

const SQL_SYSTEM = `Tu es un expert SQL Databricks Spark SQL pour NovaRetail.
Tu generes uniquement une requete SELECT valide.

Regles strictes :
- Utilise uniquement les tables et colonnes du schema fourni.
- Ne fais jamais INSERT, UPDATE, DELETE, DROP, CREATE, ALTER, TRUNCATE, MERGE.
- Ne mets pas de point-virgule final.
- Ne mets pas de markdown, pas de backticks, pas d'explication.
- Si la requete peut retourner beaucoup de lignes, ajoute LIMIT 100.
- Utilise les noms exacts des colonnes.`;
export async function generateSql(question, schemaCatalog) {
  const sql = await chat([
    { role: 'system', content: SQL_SYSTEM },
    {
      role: 'user',
      content: `Schema disponible :\n\n${schemaCatalog}\n\nQuestion : ${question}`
    }
  ]);

  return extractSql(sql);
}
function extractSql(text) {
  const fenced = text.match(/```(?:sql)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1] : text;

  return raw.trim().replace(/;+\s*$/, '');
}
