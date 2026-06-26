import { fetchLocalCsvDocuments } from '../src/index/fetch-local-csv.js';
import { chunkDocuments } from '../src/rag/chunker.js';
import { embedText } from '../src/rag/embeddings.js';
import { saveIndex } from '../src/rag/vector-store.js';
console.log('1/3 - Lecture des datamarts CSV NovaRetail...');
const documents = fetchLocalCsvDocuments();
const chunks = chunkDocuments(documents);

console.log(`   ${documents.length} documents metier`);
console.log(`   ${chunks.length} chunks`);

console.log('2/3 - Generation des embeddings avec Ollama...');
const index = [];
for (let i = 0; i < chunks.length; i += 1) {
  const chunk = chunks[i];
  console.log(`   ${i + 1}/${chunks.length} ${chunk.id}`);

  const embedding = await embedText(chunk.text);
  index.push({
    ...chunk,
    embedding
  });
}

console.log('3/3 - Sauvegarde de l index local...');
saveIndex(index, chunks);

console.log('Index pret dans data/index.json');
console.log('Chunks lisibles dans data/chunks.json');
