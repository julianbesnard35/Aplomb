/**
 * Calculateur « Votre temps » : fonction pure, 100 % côté navigateur.
 * Hypothèse : Aplomb prend en charge tout le temps indiqué. On ne compte donc que
 * le temps passé sur ce qu'Aplomb fait (notes de chantier, devis, factures),
 * pas toute la gestion administrative.
 */
export interface EntreesCalcul {
  heuresSemaine: number;  // h / semaine sur les notes, devis et factures
  tauxJournalier: number; // € / jour
  heuresParJour: number;  // hypothèse : 7
  semainesParAn: number;  // hypothèse : 45
}

export interface ResultatCalcul { heuresSemaine: number; heuresAn: number; valeurAn: number }

export const ENTREES_DEFAUT: EntreesCalcul = { heuresSemaine: 5, tauxJournalier: 300, heuresParJour: 7, semainesParAn: 45 };

export function calculer(e: EntreesCalcul): ResultatCalcul {
  const heuresAn = e.heuresSemaine * e.semainesParAn;
  const valeurAn = e.heuresParJour > 0 ? heuresAn * (e.tauxJournalier / e.heuresParJour) : 0;
  return { heuresSemaine: e.heuresSemaine, heuresAn, valeurAn };
}

/** Arrondi d'affichage de la valeur : à la dizaine d'euros (c'est une estimation). */
export const arrondiDizaine = (n: number) => Math.round(n / 10) * 10;
