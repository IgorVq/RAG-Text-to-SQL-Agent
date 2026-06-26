# RAG NovaRetail

Projet minimal Node.js pour interroger les datamarts CSV NovaRetail avec Ollama.

## Prérequis

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

## Commandes

```bash
npm run index:local
npm run chat
```

## Données utilisées

Le projet lit les CSV dans :

```text
../donnees/04_datamarts/
```

Fichiers utilisés :

```text
dm_ventes_commercial.csv
dm_logistique_stock.csv
dm_marketing_client.csv
```
