import { retrieve } from '../rag/retriever.js';
import { answerFromRag } from '../rag/answer.js';
import { askDataQuestion } from '../chat/pipeline.js';
export async function toolRag(question, history = []) {
  const hits = await retrieve(question);
  const context = hits
    .map((hit) => `Source: ${hit.source}\n${hit.text}`)
    .join('\n\n');
  const answer = await answerFromRag(question, context, history);

  return {
    tool: 'rag',
    answer,
    sources: hits.map((hit) => ({
      source: hit.source,
      score: hit.score
    }))
  };
}
export async function toolSql(question) {
  const result = await askDataQuestion(question);

  return {
    tool: 'sql',
    ...result
  };
}

export const TOOL_CATALOG = [
  {
    id: 'rag',
    description: 'Definitions, documentation metier, contexte NovaRetail et tendances deja indexees.',
    examples: [
      'C est quoi le churn 90j ?',
      'Resume les ventes par canal',
      'Explique le segment Premium'
    ]
  },
  {
    id: 'sql',
    description: 'Calculs precis et chiffres a jour depuis Databricks : CA, marge, top, comptage, moyenne.',
    examples: [
      'Quel canal genere le plus de CA ?',
      'Combien de clients Premium sont en churn ?',
      'Top 5 magasins par marge'
    ]
  }
];

