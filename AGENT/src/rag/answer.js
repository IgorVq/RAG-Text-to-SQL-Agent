import { chat } from '../chat/llm.js';

const SYSTEM = `Tu es un assistant analytique NovaRetail.
Tu reponds en francais uniquement a partir du contexte RAG fourni.
Si l'information manque, dis-le clairement.
N'invente jamais de chiffres.`;
export async function answerFromRag(question, context, history = []) {
  return chat([
    { role: 'system', content: SYSTEM },
    ...history,
    {
      role: 'user',
      content: `Contexte RAG :\n\n${context}\n\nQuestion : ${question}`
    }
  ]);
}

