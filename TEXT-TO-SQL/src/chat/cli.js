import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { askDataQuestion } from './pipeline.js';

const color = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
  red: '\x1b[31m'
};

const rl = readline.createInterface({ input, output });

console.log(`${color.cyan}NovaRetail Text-to-SQL${color.reset}`);
console.log(`${color.gray}Tape exit pour quitter.${color.reset}\n`);

while (true) {
  const question = await rl.question(`${color.green}Question > ${color.reset}`);

  if (!question.trim() || ['exit', 'quit', 'q'].includes(question.trim().toLowerCase())) {
    break;
  }

  try {
    console.log(`${color.gray}Generation SQL et execution Databricks...${color.reset}`);
    const result = await askDataQuestion(question);

    console.log(`\n${color.gray}SQL genere:${color.reset}`);
    console.log(result.sql);

    console.log(`\n${color.gray}Nombre de lignes:${color.reset} ${result.rowCount}`);

    console.log(`\n${color.cyan}Reponse:${color.reset}`);
    console.log(`${color.cyan}${result.answer}${color.reset}`);
    console.log(`${color.gray}${'-'.repeat(60)}${color.reset}\n`);
  } catch (error) {
    console.error(`\n${color.red}Erreur:${color.reset} ${error.message}\n`);
  }
}

rl.close();

