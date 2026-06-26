import { config } from '../config.js';
export function chunkDocuments(documents) {
  const chunks = [];

  for (const document of documents) {
    const parts = splitText(document.text, config.rag.chunkSize);

    parts.forEach((text, index) => {
      chunks.push({
        id: `${document.source}#${index + 1}`,
        source: document.source,
        title: document.title,
        text
      });
    });
  }

  return chunks;
}
function splitText(text, maxLength) {
  if (text.length <= maxLength) {
    return [text];
  }

  const lines = text.split('\n');
  const chunks = [];
  let current = '';

  for (const line of lines) {
    if ((current + '\n' + line).trim().length > maxLength && current) {
      chunks.push(current.trim());
      current = line;
    } else {
      current = `${current}\n${line}`.trim();
    }
  }

  if (current) {
    chunks.push(current.trim());
  }

  return chunks;
}
