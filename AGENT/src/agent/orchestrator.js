import { chat } from '../chat/llm.js';
import { routeQuestion } from './router.js';
import { toolRag, toolSql } from './tools.js';

const SYNTHESIS_SYSTEM = `Tu es l'assistant NovaRetail unifie.
Tu reponds toujours en francais.
Tu fusionnes les resultats RAG et SQL si les deux sont fournis.
N'invente aucun chiffre.`;
export async function askAgent(question, history = []) {
  const { tool, reason } = await routeQuestion(question);

  if (tool === 'none') {
    const answer = 'Bonjour, je suis prêt à répondre à vos questions NovaRetail.';
    return { answer, tool, reason };
  }

  let ragResult = null;
  let sqlResult = null;

  if (tool === 'rag' || tool === 'both') {
    ragResult = await toolRag(question, history);
  }

  if (tool === 'sql' || tool === 'both') {
    sqlResult = await toolSql(question);
  }

  if (tool === 'rag') {
    return { answer: ragResult.answer, tool, reason, rag: ragResult };
  }

  if (tool === 'sql') {
    return { answer: sqlResult.answer, tool, reason, sql: sqlResult };
  }

  const answer = await chat([
    { role: 'system', content: SYNTHESIS_SYSTEM },
    {
      role: 'user',
      content: [
        `Question : ${question}`,
        `Raison du routage : ${reason}`,
        ragResult ? `RAG :\n${ragResult.answer}\nSources : ${JSON.stringify(ragResult.sources)}` : '',
        sqlResult ? `SQL :\n${sqlResult.answer}\nRequete : ${sqlResult.sql}` : ''
      ].filter(Boolean).join('\n\n')
    }
  ]);

  return {
    answer,
    tool,
    reason,
    rag: ragResult,
    sql: sqlResult
  };
}
