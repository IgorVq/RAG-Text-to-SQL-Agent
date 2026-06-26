import path from 'node:path';
import { config } from '../config.js';
import { readCsv } from './csv.js';
export function fetchLocalCsvDocuments() {
  const ventes = readCsv(path.join(config.datamartDir, 'dm_ventes_commercial.csv'));
  const logistique = readCsv(path.join(config.datamartDir, 'dm_logistique_stock.csv'))
    .map((row) => ({
      ...row,
      nom_magasin: row.nom_magasin || nomMagasin(row.magasin_id),
      type_point: row.type_point || typePoint(row.magasin_id)
    }));
  const marketing = readCsv(path.join(config.datamartDir, 'dm_marketing_client.csv'));
  return [
    caParCanal(ventes),
    margeParCategorie(ventes),
    canauxMagasin001(ventes),
    periodeVentes(ventes),
    churnParSegment(marketing),
    churnParRegion(marketing),
    ruptureDernierSnapshot(logistique),
    stockMoyenParTypePoint(logistique)
  ];
}
function caParCanal(rows) {
  const agg = groupRows(rows, 'canal', () => ({ ca: 0, marge: 0, quantite: 0 }));

  for (const row of rows) {
    const item = agg.get(row.canal);
    item.ca += number(row.ca_ht);
    item.marge += number(row.marge_totale);
    item.quantite += number(row.quantite_totale);
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].ca - a[1].ca)
    .map(([canal, item]) => `${canal} | ${round(item.ca, 2)} | ${round(item.marge, 2)} | ${item.quantite}`);

  return {
    source: 'ventes_ca_canal',
    title: 'CA HT par canal',
    text: [
      'CA HT par canal dans dm_ventes_commercial.',
      'canal | ca_ht_total | marge_totale | quantite_totale',
      ...lines
    ].join('\n')
  };
}
function margeParCategorie(rows) {
  const agg = groupRows(rows, 'categorie', () => ({ ca: 0, marge: 0, quantite: 0 }));

  for (const row of rows) {
    const item = agg.get(row.categorie);
    item.ca += number(row.ca_ht);
    item.marge += number(row.marge_totale);
    item.quantite += number(row.quantite_totale);
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].marge - a[1].marge)
    .slice(0, 10)
    .map(([categorie, item]) => `${categorie} | ${round(item.marge, 2)} | ${round(item.ca, 2)} | ${item.quantite}`);

  return {
    source: 'ventes_marge_categorie',
    title: 'Top categories par marge',
    text: [
      'Top categories produit par marge totale dans dm_ventes_commercial.',
      'categorie | marge_totale | ca_ht_total | quantite_totale',
      ...lines
    ].join('\n')
  };
}
function canauxMagasin001(rows) {
  const rowsMagasin = rows.filter((row) => row.magasin_id === 'MAG-001');
  const agg = groupRows(rowsMagasin, 'canal', () => ({ ca: 0, lignes: 0 }));

  for (const row of rowsMagasin) {
    const item = agg.get(row.canal);
    item.ca += number(row.ca_ht);
    item.lignes += number(row.nb_lignes);
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].ca - a[1].ca)
    .map(([canal, item]) => `${canal} | ${round(item.ca, 2)} | ${item.lignes}`);

  return {
    source: 'ventes_magasin_001_canaux',
    title: 'Canaux de vente du magasin MAG-001',
    text: [
      'Canaux presents pour le magasin MAG-001 dans dm_ventes_commercial.',
      'Si marketplace est absent, aucune vente marketplace n est presente pour MAG-001 dans les donnees indexees.',
      'canal | ca_ht_total | nb_lignes',
      ...lines
    ].join('\n')
  };
}
function periodeVentes(rows) {
  const dates = rows.map((row) => row.date_vente).filter(Boolean).sort();

  return {
    source: 'ventes_periode',
    title: 'Periode couverte par les ventes',
    text: [
      'Periode couverte par dm_ventes_commercial.',
      `date_min | ${dates[0]}`,
      `date_max | ${dates[dates.length - 1]}`,
      'Les donnees indexees ne permettent pas de repondre sur une annee hors de cette periode.'
    ].join('\n')
  };
}
function churnParSegment(rows) {
  const agg = groupRows(rows, 'segment', () => ({ clients: 0, churn: 0, montant: 0 }));

  for (const row of rows) {
    const item = agg.get(row.segment);
    item.clients += 1;
    item.churn += number(row.churn_90j);
    item.montant += number(row.montant_total);
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].churn - a[1].churn)
    .map(([segment, item]) => `${segment} | ${item.clients} | ${item.churn} | ${round(item.montant, 2)}`);

  return {
    source: 'marketing_churn_segment',
    title: 'Churn par segment client',
    text: [
      'Churn 90 jours par segment dans dm_marketing_client.',
      'segment | nb_clients | nb_churn_90j | montant_total',
      ...lines
    ].join('\n')
  };
}
function churnParRegion(rows) {
  const agg = groupRows(rows, 'region', () => ({ clients: 0, churn: 0 }));

  for (const row of rows) {
    const item = agg.get(row.region);
    item.clients += 1;
    item.churn += number(row.churn_90j);
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].churn - a[1].churn)
    .slice(0, 10)
    .map(([region, item]) => `${region} | ${item.clients} | ${item.churn} | ${round(item.churn / item.clients, 4)}`);

  return {
    source: 'marketing_churn_region',
    title: 'Churn par region',
    text: [
      'Top regions par nombre de clients en churn 90 jours dans dm_marketing_client.',
      'region | nb_clients | nb_churn_90j | taux_churn',
      ...lines
    ].join('\n')
  };
}
function ruptureDernierSnapshot(rows) {
  const latestDate = rows.map((row) => row.date_snapshot).sort().at(-1);
  const lines = rows
    .filter((row) => row.date_snapshot === latestDate)
    .sort((a, b) => number(b.taux_rupture) - number(a.taux_rupture))
    .slice(0, 10)
    .map((row) => `${row.magasin_id} | ${row.nom_magasin} | ${row.type_point} | ${row.stock_total} | ${row.nb_ruptures} | ${row.taux_rupture}`);

  return {
    source: 'logistique_rupture_dernier_snapshot',
    title: 'Pires taux de rupture sur le dernier snapshot',
    text: [
      `Top magasins avec le pire taux de rupture sur le dernier snapshot disponible (${latestDate}) dans dm_logistique_stock.`,
      'magasin_id | nom_magasin | type_point | stock_total | nb_ruptures | taux_rupture',
      ...lines
    ].join('\n')
  };
}
function stockMoyenParTypePoint(rows) {
  const agg = groupRows(rows, 'type_point', () => ({ stock: 0, lignes: 0, ruptures: 0 }));

  for (const row of rows) {
    const item = agg.get(row.type_point);
    item.stock += number(row.stock_total);
    item.ruptures += number(row.nb_ruptures);
    item.lignes += 1;
  }

  const lines = [...agg.entries()]
    .sort((a, b) => b[1].stock / b[1].lignes - a[1].stock / a[1].lignes)
    .map(([typePoint, item]) => `${typePoint} | ${round(item.stock / item.lignes, 2)} | ${round(item.ruptures / item.lignes, 2)}`);

  return {
    source: 'logistique_stock_moyen_type_point',
    title: 'Stock total moyen par type de point',
    text: [
      'Stock total moyen et ruptures moyennes par type_point dans dm_logistique_stock.',
      'type_point | stock_total_moyen | nb_ruptures_moyen',
      ...lines
    ].join('\n')
  };
}
function groupRows(rows, key, createValue) {
  const map = new Map();

  for (const row of rows) {
    const value = row[key] || 'inconnu';
    if (!map.has(value)) {
      map.set(value, createValue());
    }
  }

  return map;
}
function number(value) {
  return Number.parseFloat(value || '0') || 0;
}
function round(value, digits) {
  return Number(value.toFixed(digits));
}
function typePoint(magasinId) {
  if (magasinId === 'MAG-WEB') {
    return 'web';
  }

  if (magasinId?.startsWith('ENT-')) {
    return 'entrepot';
  }

  if (magasinId?.startsWith('MAG-')) {
    return 'magasin';
  }

  return 'inconnu';
}
function nomMagasin(magasinId) {
  if (magasinId === 'MAG-WEB') {
    return 'Boutique en ligne';
  }

  if (magasinId?.startsWith('ENT-')) {
    return `Entrepot ${magasinId}`;
  }

  if (magasinId?.startsWith('MAG-')) {
    return `Magasin ${magasinId}`;
  }

  return magasinId || 'inconnu';
}
