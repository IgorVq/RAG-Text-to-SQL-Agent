import fs from 'node:fs';
import { config } from '../config.js';
export function saveIndex(entries, chunks) {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(config.indexPath, JSON.stringify(entries, null, 2));
  fs.writeFileSync(config.chunksPath, JSON.stringify(chunks, null, 2));
}
export function loadIndex() {
  if (!fs.existsSync(config.indexPath)) {
    throw new Error('Index introuvable. Lance d abord: npm run index:local');
  }

  return JSON.parse(fs.readFileSync(config.indexPath, 'utf8'));
}
export function searchSimilar(entries, queryEmbedding, topK) {
  return entries
    .map((entry) => ({
      ...entry,
      score: cosineSimilarity(queryEmbedding, entry.embedding)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
