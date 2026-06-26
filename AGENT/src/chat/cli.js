import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { askAgent } from '../agent/orchestrator.js';

const color = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
  red: '\x1b[31m'
};

const rl = readline.createInterface({ input, output });
const history = [];

console.log(`${color.cyan}NovaRetail Agent RAG + SQL${color.reset}`);
console.log(`${color.gray}Tape exit pour quitter.${color.reset}\n`);
async function main() {
  while (true) {
    let question;

    try {
      question = await rl.question(`${color.green}Question > ${color.reset}`);
    } catch (error) {
      if (error.code === 'ERR_USE_AFTER_CLOSE') {
        break;
      }

      throw error;
    }

    if (!question.trim() || ['exit', 'quit', 'q'].includes(question.trim().toLowerCase())) {
      break;
    }

    try {
      console.log(`${color.gray}Routage et execution...${color.reset}`);
      const result = await askAgent(question, history);

      console.log(`\n${color.gray}Outil utilise:${color.reset} ${result.tool}`);
      console.log(`${color.gray}Raison:${color.reset} ${result.reason}`);

      console.log(`\n${color.cyan}Reponse:${color.reset}`);
      console.log(`${color.cyan}${result.answer}${color.reset}`);

      if (result.sql?.sql) {
        console.log(`\n${color.gray}SQL:${color.reset}`);
        console.log(result.sql.sql);
      }

      if (result.rag?.sources?.length) {
        console.log(`\n${color.gray}Sources RAG:${color.reset}`);
        for (const source of result.rag.sources) {
          console.log(`${color.gray}- ${source.source} (${source.score.toFixed(3)})${color.reset}`);
        }
      }

      console.log(`${color.gray}${'-'.repeat(60)}${color.reset}\n`);

      history.push({ role: 'user', content: question });
      history.push({ role: 'assistant', content: result.answer });
      if (history.length > 8) {
        history.splice(0, history.length - 8);
      }
    } catch (error) {
      console.error(`\n${color.red}Erreur:${color.reset} ${error.message}\n`);
    }
  }

  rl.close();
}

main().catch((error) => {
  console.error(`\n${color.red}Erreur:${color.reset} ${error.message}\n`);
  rl.close();
  process.exit(1);
});
