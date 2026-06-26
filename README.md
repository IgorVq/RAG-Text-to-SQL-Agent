# RAG / Text-to-SQL / Agent NovaRetail

Ce dépôt contient trois petits projets Node.js autour des datamarts NovaRetail.

- `RAG` : répond à partir des CSV indexés localement.
- `TEXT-TO-SQL` : génère du SQL et interroge Databricks.
- `AGENT` : choisit automatiquement entre RAG, SQL, les deux, ou aucun outil.

## Prérequis

- Node.js 18+
- Ollama installé
- Modèles Ollama :

```bash
ollama pull mistral
ollama pull nomic-embed-text
```

Pour `TEXT-TO-SQL` et `AGENT`, il faut aussi un SQL Warehouse Databricks et un fichier `.env` complété.

## How to use

### 1. RAG

```bash
cd RAG
npm install
npm run index:local
npm run chat
```

### 2. Text-to-SQL

```bash
cd TEXT-TO-SQL
npm install
cp .env.example .env
npm run schema
npm run chat
```

Avant `npm run schema`, compléter `.env` avec les informations Databricks.

### 3. Agent hybride

```bash
cd AGENT
npm install
cp .env.example .env
npm run index:local
npm run schema
npm run chat
```

Avant `npm run schema`, compléter `.env` avec les informations Databricks.
