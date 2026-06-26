import { chat } from '../chat/llm.js';

const ANSWER_SYSTEM = `Tu es un analyste NovaRetail.
Tu reponds toujours en francais.
Tu t'appuies uniquement sur les resultats SQL fournis.
Si les resultats sont vides, dis-le clairement.
N'invente aucun chiffre.
Reponse courte : 2 a 5 phrases.`;
export async function summarizeAnswer(question, sql, rows) {
  const preview = JSON.stringify(rows.slice(0, 50), null, 2);
  const truncated = rows.length > 50 ? `\n... ${rows.length - 50} ligne(s) supplementaire(s)` : '';

  return chat([
    { role: 'system', content: ANSWER_SYSTEM },
    {
      role: 'user',
      content: [
        `Question : ${question}`,
        `SQL execute :\n${sql}`,
        `Resultats SQL (${rows.length} ligne(s)) :\n${preview}${truncated}`
      ].join('\n\n')
    }
  ]);
}
