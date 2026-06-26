import { config } from '../config.js';
export async function askLlm(question, chunks) {
  const context = chunks
    .map((chunk, index) => {
      return `Source ${index + 1}: ${chunk.source}\n${chunk.text}`;
    })
    .join('\n\n');

  const messages = [
    {
      role: 'system',
      content: [
        'Tu es un assistant analyste pour NovaRetail.',
        'Tu réponds en français à partir UNIQUEMENT des extraits de datamarts fournis.',
        'Si les données ne permettent pas de répondre, dis exactement: "Je ne trouve pas cette information dans les datamarts indexés."',
        'Cite toujours la source utilisée et les valeurs importantes.',
        'N invente jamais de chiffres.'
      ].join('\n')
    },
    {
      role: 'user',
      content: `Contexte:\n${context}\n\nQuestion:\n${question}`
    }
  ];
  const response = await fetch(`${config.ollamaBaseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.chatModel,
      messages,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`Erreur Ollama chat: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.message.content;
}
