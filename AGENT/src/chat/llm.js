import { config } from '../config.js';
export async function chat(messages, { temperature = 0.2 } = {}) {
  const response = await fetch(`${config.ollama.baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.ollama.chatModel,
      messages,
      stream: false,
      options: {
        temperature
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Erreur Ollama: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.message?.content?.trim() || '';
}

