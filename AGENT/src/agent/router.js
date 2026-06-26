import { chat } from '../chat/llm.js';
import { TOOL_CATALOG } from './tools.js';

const ROUTER_SYSTEM = `Tu es un routeur d'intention pour NovaRetail.
Tu choisis un outil parmi : rag, sql, both, none.

Regles :
- rag : definition, explication, documentation, tendance deja indexee
- sql : chiffre precis, comptage, somme, moyenne, top, filtre, donnees a jour Databricks
- both : contexte metier ET chiffre precis dans la meme question
- none : salutation ou question hors sujet

Reponds uniquement avec un JSON valide :
{"tool":"rag|sql|both|none","reason":"explication courte"}`;
export async function routeQuestion(question) {
  const deterministic = deterministicRoute(question);
  if (deterministic) {
    return deterministic;
  }

  const catalog = TOOL_CATALOG.map((tool) => {
    return `- ${tool.id}: ${tool.description}\n  Exemples: ${tool.examples.join(' ; ')}`;
  }).join('\n');

  const raw = await chat([
    { role: 'system', content: ROUTER_SYSTEM },
    {
      role: 'user',
      content: `Catalogue outils :\n${catalog}\n\nQuestion : ${question}`
    }
  ], { temperature: 0 });

  return parseRouterJson(raw, question);
}
function deterministicRoute(question) {
  const q = question.toLowerCase().trim();
  const asksForExplanation = /\b(explique|definition|définition|c'est quoi|signifie|pourquoi)\b/.test(q);
  const asksForFreshNumber = /\b(combien|total|top|somme|moyenne|ca|chiffre|nombre|marge|clients?|génère|genere)\b/.test(q);

  if (/^(bonjour|salut|hello|merci|ça va|ca va)\b/.test(q)) {
    return { tool: 'none', reason: 'Salutation ou message sans demande analytique' };
  }

  if (asksForExplanation && asksForFreshNumber) {
    return { tool: 'both', reason: 'La question demande une explication et un chiffre' };
  }

  if (asksForFreshNumber) {
    return { tool: 'sql', reason: 'La question demande un chiffre ou un calcul à jour' };
  }

  if (asksForExplanation || /\b(resume|résume)\b/.test(q)) {
    return { tool: 'rag', reason: 'La question demande du contexte ou une explication' };
  }

  return null;
}
function parseRouterJson(raw, question) {
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : raw);
    const tool = ['rag', 'sql', 'both', 'none'].includes(parsed.tool)
      ? parsed.tool
      : fallbackRoute(question);

    return {
      tool,
      reason: parsed.reason || 'Routage automatique'
    };
  } catch {
    return {
      tool: fallbackRoute(question),
      reason: 'Routage de secours'
    };
  }
}
function fallbackRoute(question) {
  const q = question.toLowerCase().trim();

  if (/^(bonjour|salut|hello|merci|ça va|ca va)/.test(q)) {
    return 'none';
  }

  if (/\b(explique|definition|définition|c'est quoi|signifie)\b/.test(q)
    && /\b(ca|chiffre|combien|total|nombre|somme|moyenne|top)\b/.test(q)) {
    return 'both';
  }

  if (/\b(combien|total|top|somme|moyenne|ca|chiffre|nombre|marge|clients?)\b/.test(q)) {
    return 'sql';
  }

  if (/\b(explique|definition|définition|c'est quoi|signifie|resume|résume)\b/.test(q)) {
    return 'rag';
  }

  return 'both';
}
