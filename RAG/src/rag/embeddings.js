import { config } from '../config.js';
export async function embedText(text) {
  const response = await fetch(`${config.ollamaBaseUrl}/api/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.embedModel,
      prompt: text
    })
  });

  if (!response.ok) {
    throw new Error(`Erreur Ollama embeddings: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.embedding;
}
