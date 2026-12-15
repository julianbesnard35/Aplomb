import type { Ligne } from '../data/exemple';

const eurosFmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const nombreFmt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const euros = (n: number) => eurosFmt.format(n);
export const nombre = (n: number) => nombreFmt.format(n);
export const date = (iso: string) => dateFmt.format(new Date(iso));

export const totalLigne = (l: Ligne) => (l.prix === null ? null : l.qte * l.prix);
/** Total des seules lignes dont le prix est confirmé. */
export const totalConfirme = (lignes: Ligne[]) =>
  lignes.reduce((s, l) => s + (l.prix === null ? 0 : l.qte * l.prix), 0);
export const prixManquants = (lignes: Ligne[]) => lignes.filter((l) => l.prix === null).length;

/** Lit un nombre saisi à la française (« 38,5 », « 1 250 »). Renvoie null si invalide. */
export function lireNombre(saisie: string): number | null {
  const propre = saisie.replace(/[\s  €]/g, '').replace(',', '.');
  if (propre === '' || !/^-?\d+(\.\d+)?$/.test(propre)) return null;
  return Number(propre);
}

export const pluriel = (n: number, un: string, plusieurs: string) => `${nombre(n)} ${n > 1 ? plusieurs : un}`;
