# NovaRetail Text-to-SQL

Assistant Node.js qui transforme une question en français en SQL, exécute la requête sur Databricks puis résume le résultat en français avec Ollama.

## Installation

```bash
npm install
cp .env.example .env
```

Compléter ensuite `.env` avec les informations Databricks.

## Commandes

```bash
npm run schema
npm run chat
```

## Ordre d'utilisation

1. Compléter `.env`
2. Lancer `npm run schema`
3. Vérifier `data/schema.json`
4. Lancer `npm run chat`

