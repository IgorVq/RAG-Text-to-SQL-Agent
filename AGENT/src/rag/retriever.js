import { config } from '../config.js';
import { embedText } from './embeddings.js';
import { loadIndex, searchSimilar } from './vector-store.js';
export async function retrieve(question) {
  const index = loadIndex();
  const questionEmbedding = await embedText(question);
  return searchSimilar(index, questionEmbedding, config.rag.topK);
}
