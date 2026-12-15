import type { Ligne } from '../data/exemple';

/** Nombre au format français pour tableur : virgule décimale, sans séparateur de milliers. */
const n = (x: number) => x.toFixed(2).replace('.', ',');
const cellule = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function csvLignes(entete: string[][], lignes: Ligne[]): string {
  const rows: string[][] = [
    ...entete,
    [],
    ['Rubrique', 'Libellé', 'Quantité', 'Unité', 'Prix unitaire HT', 'Total HT'],
    ...lignes.map((l) => [
      l.rubrique, l.libelle, l.qte.toString().replace('.', ','), l.unite,
      l.prix === null ? 'à confirmer' : n(l.prix),
      l.prix === null ? '' : n(l.prix * l.qte),
    ]),
  ];
  // BOM UTF-8 pour qu'Excel lise les accents ; séparateur point-virgule.
  return '﻿' + rows.map((r) => r.map(cellule).join(';')).join('\r\n');
}

export function telecharger(nomFichier: string, contenu: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
