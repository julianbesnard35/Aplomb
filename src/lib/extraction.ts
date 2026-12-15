/**
 * Extraction PAR RÈGLES SIMPLES (aucune IA) : repère « mot + nombre + unité ».
 * La vraie lecture de la note sera branchée plus tard. Aucun prix n'est deviné.
 */
import type { Ligne } from '../data/exemple';

const RUBRIQUES: [RegExp, string][] = [
  [/carrel/i, 'Carrelage'], [/fa[iï]ence/i, 'Faïence'], [/d[ée]pos/i, 'Dépose'],
  [/peint/i, 'Peinture'], [/ardoise|tuile|couverture|toit/i, 'Couverture'],
  [/goutti|zinc/i, 'Zinguerie'], [/tableau|[ée]lectri|prise|disjonct/i, 'Électricité'],
  [/plomb|lavabo|douche|wc/i, 'Plomberie'], [/jour/i, 'Durée'],
];
const rubriqueDe = (t: string) => RUBRIQUES.find(([re]) => re.test(t))?.[1] ?? 'Travaux';
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const UNITE = '(m²|m2|ml|m|u|jours?|h)';

export interface ResultatExtraction {
  client?: string;
  titre?: string;
  lignes: Omit<Ligne, 'id'>[];
}

export function extraire(brut: string): ResultatExtraction {
  // Dictée : « 12 mètres carrés » → « 12 m² », etc.
  const note = brut
    .replace(/m[eè]tres?\s+carr[ée]s?/gi, 'm²')
    .replace(/m[eè]tres?\s+lin[ée]aires?/gi, 'ml')
    .replace(/(\d)\s*m[eè]tres?\b/gi, '$1 m');
  const morceaux = note.split(/(?<!\b(?:M|Mr|Dr))\.(?!\d)|[;\n]+|,(?!\d)/).map((s) => s.trim()).filter(Boolean);
  const res: ResultatExtraction = { lignes: [] };

  const premier = morceaux[0] ?? '';
  const civ = premier.match(/^(mme|m\.|mr|madame|monsieur|mlle|mademoiselle)\s+([A-Za-zÀ-ÿ'-]+)/i);
  if (civ) {
    const t = civ[1].toLowerCase();
    const titre = t.startsWith('mad') || t === 'mme' ? 'Mme' : t.startsWith('mademoiselle') || t === 'mlle' ? 'Mlle' : 'M.';
    res.client = `${titre} ${civ[2].charAt(0).toUpperCase()}${civ[2].slice(1)}`;
  }
  const titre = note.match(/salle de bain|cuisine|toiture|tableau électrique|terrasse|façade|chambre|séjour/i);
  if (titre) res.titre = majuscule(titre[0].toLowerCase());

  for (const m of morceaux) {
    const mesure = m.match(new RegExp(`^(.*?)(\\d+(?:[.,]\\d+)?)\\s*${UNITE}(?![a-z0-9²])`, 'i'));
    if (mesure) {
      const libelle = mesure[1].trim().replace(/^(prévoir|prevoir)\s*/i, '');
      const unite = mesure[3].toLowerCase().replace('m2', 'm²').replace(/^jour$/, 'jours');
      const qte = Number(mesure[2].replace(',', '.'));
      const estDuree = unite.startsWith('jour');
      res.lignes.push({
        rubrique: estDuree ? 'Durée' : rubriqueDe(libelle),
        libelle: estDuree ? 'Durée estimée' : majuscule(libelle || 'Travaux'),
        qte, unite, prix: null,
      });
      continue;
    }
    const depose = m.match(/^d[ée]pos(?:er|e)\s+(.*)$/i);
    if (depose) res.lignes.push({ rubrique: 'Dépose', libelle: `Dépose ${depose[1].replace(/^(l'|le |la |les )/i, '')}`, qte: 1, unite: 'u', prix: null });
  }
  return res;
}
