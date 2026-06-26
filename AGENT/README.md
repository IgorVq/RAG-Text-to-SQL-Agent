# NovaRetail Agent RAG + Text-to-SQL

Agent hybride qui choisit automatiquement entre :

- RAG : contexte métier et données indexées
- Text-to-SQL : chiffres à jour dans Databricks
- both : les deux
- none : salutation ou hors sujet

## Installation

```bash
npm install
```

Compléter `.env` si besoin.

## Préparation

```bash
npm run index:local
npm run schema
```

## Chat

```bash
npm run chat
```

