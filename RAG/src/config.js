import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
export const config = {
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  chatModel: process.env.OLLAMA_CHAT_MODEL || 'llama3.2',
  embedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',
  topK: 5,
  chunkSize: 800,
  datamartDir: path.resolve(rootDir, '..', 'donnees', '04_datamarts'),
  dataDir: path.resolve(rootDir, 'data'),
  indexPath: path.resolve(rootDir, 'data', 'index.json'),
  chunksPath: path.resolve(rootDir, 'data', 'chunks.json')
};
