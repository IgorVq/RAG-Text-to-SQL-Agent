import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { retrieve } from '../rag/retriever.js';
import { askLlm } from './llm.js';
const color = {
  reset: '\x1b[0m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  gray: '\x1b[90m'
};
const separator = `${color.gray}${'-'.repeat(60)}${color.reset}`;

const rl = readline.createInterface({ input, output });

console.log(`${color.blue}Chat RAG NovaRetail${color.reset}`);
console.log(`${color.gray}Tape exit pour quitter.${color.reset}`);
while (true) {
  let question;

  try {
    question = await rl.question(`\n${color.green}Question > ${color.reset}`);
  } catch (error) {
    if (error.code === 'ERR_USE_AFTER_CLOSE') {
      break;
    }

    throw error;
  }

  if (question.trim().toLowerCase() === 'exit') {
    break;
  }

  if (!question.trim()) {
    continue;
  }

  try {
    const chunks = await retrieve(question);
    const answer = await askLlm(question, chunks);

    console.log(`\n${color.cyan}Réponse:${color.reset}`);
    console.log(`${color.cyan}${answer}${color.reset}`);

    console.log(`\n${color.gray}Sources:${color.reset}`);
    for (const chunk of chunks) {
      console.log(`${color.gray}- ${chunk.source} (${chunk.score.toFixed(3)})${color.reset}`);
    }

    console.log(`\n${separator}`);
  } catch (error) {
    console.error(`\n${color.red}Erreur:${color.reset} ${error.message}`);
    console.log(`\n${separator}`);
  }
}

rl.close();
