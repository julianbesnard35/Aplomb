/**
 * Données d'exemple d'Aplomb. TOUT est inventé : artisan, clients, chantiers, prix.
 * Ce fichier est la seule source des données de démonstration ; il sera remplacé
 * par les vraies données (Airtable via une couche serveur) dans un prompt suivant.
 */

export type StatutChantier = 'brouillon' | 'devis_pret' | 'devis_envoye' | 'a_facturer' | 'facture';
export type StatutDevis = 'bloque' | 'pret' | 'envoye' | 'accepte';
export type StatutFacture = 'a_emettre' | 'emise' | 'payee';

export interface Ligne {
  id: string;
  rubrique: string;
  libelle: string;
  qte: number;
  unite: string;
  /** null = « à confirmer » : Aplomb n'invente jamais un prix. */
  prix: number | null;
}

export interface Client {
  id: string;
  nom: string;
  ville: string;
  email: string;
  tel: string;
}

export interface Chantier {
  id: string;
  titre: string;
  clientId: string;
  statut: StatutChantier;
  note: string;
  lignes: Ligne[];
  /** Rubriques qu'un devis complet doit contenir. */
  rubriquesAttendues: string[];
  maj: string; // ISO
  archive?: boolean;
  /** Toutes les versions de la note, la plus ancienne d'abord. */
  notes?: { date: string; texte: string }[];
  /** Compte rendu : ce qui a été décidé, dans l'ordre. */
  journal?: { date: string; type: 'note' | 'choix' | 'devis'; texte: string }[];
}

export interface Devis {
  id: string;
  chantierId: string;
  statut: StatutDevis;
  /** Copie des lignes au moment de la génération (vide tant que le devis est bloqué). */
  lignes: Ligne[];
  date: string; // ISO
  /** 1 à la génération, +1 à chaque modification. */
  version?: number;
}

export interface Facture {
  id: string;
  chantierId: string;
  devisId?: string;
  statut: StatutFacture;
  lignes: Ligne[];
  date: string; // ISO
}

export interface Profil {
  nom: string;
  activite: string;
  metiers: string[];
  email: string;
  tel: string;
  siret: string;
  assurance: string;
}

export interface ReglagesDocuments {
  prefixeChantier: string;
  prefixeDevis: string;
  prefixeFacture: string;
  mentionDevis: string;
  tauxHoraire: number;
}

export interface ReglagesAlertes {
  devisBloque: boolean;
  devisSansReponse: boolean;
  factureAEmettre: boolean;
}

export interface DonneesExemple {
  profil: Profil;
  documents: ReglagesDocuments;
  alertes: ReglagesAlertes;
  clients: Client[];
  chantiers: Chantier[];
  devis: Devis[];
  factures: Facture[];
}

export const NOTE_EXEMPLE =
  "Mme Lefort, salle de bain rdc. Carrelage sol 12 m², faïence murs 18 m². Déposer l'ancien lavabo. Prévoir 2 jours. Joints à voir.";

export const donneesExemple = (): DonneesExemple => ({
  profil: {
    nom: 'Kevin Ortizon',
    activite: 'Artisan multi-métiers (exemple)',
    metiers: ['carrelage', 'électricité', 'toiture'],
    email: 'kevin.ortizon@exemple.fr',
    tel: '06 00 00 00 00',
    siret: '000 000 000 00000 (exemple)',
    assurance: 'Assurance : exemple',
  },
  documents: {
    prefixeChantier: 'CH',
    prefixeDevis: 'DV',
    prefixeFacture: 'FA',
    mentionDevis: 'Devis valable 30 jours. Document d’exemple, sans valeur.',
    tauxHoraire: 45,
  },
  alertes: { devisBloque: true, devisSansReponse: true, factureAEmettre: true },
  clients: [
    { id: 'CL-001', nom: 'Mme Lefort', ville: 'Rennes', email: 'lefort@exemple.fr', tel: '06 00 00 00 01' },
    { id: 'CL-002', nom: 'M. Durand', ville: 'Vitré', email: 'durand@exemple.fr', tel: '06 00 00 00 02' },
    { id: 'CL-003', nom: 'Mme Perrin', ville: 'Fougères', email: 'perrin@exemple.fr', tel: '06 00 00 00 03' },
  ],
  chantiers: [
    {
      id: 'CH-2026-014',
      titre: 'Salle de bain',
      clientId: 'CL-001',
      statut: 'brouillon',
      note: NOTE_EXEMPLE,
      rubriquesAttendues: ['Fournitures', 'Déplacement'],
      maj: '2026-12-12T09:10:00',
      notes: [{ date: '2026-12-12T09:05:00', texte: NOTE_EXEMPLE }],
      journal: [
        { date: '2026-12-12T09:05:00', type: 'note', texte: 'Note prise sur le chantier.' },
        { date: '2026-12-12T09:10:00', type: 'choix', texte: '4 lignes rangées depuis la note ; carrelage à 38,00 € le m², faïence à 42,00 € le m².' },
        { date: '2026-12-12T09:10:00', type: 'choix', texte: 'Prix de la dépose et de la durée laissés à confirmer.' },
      ],
      lignes: [
        { id: 'L1', rubrique: 'Carrelage', libelle: 'Pose carrelage sol', qte: 12, unite: 'm²', prix: 38 },
        { id: 'L2', rubrique: 'Faïence', libelle: 'Pose faïence murs', qte: 18, unite: 'm²', prix: 42 },
        { id: 'L3', rubrique: 'Dépose', libelle: 'Dépose ancien lavabo', qte: 1, unite: 'u', prix: null },
        { id: 'L4', rubrique: 'Durée', libelle: 'Durée estimée', qte: 2, unite: 'jours', prix: null },
      ],
    },
    {
      id: 'CH-2026-013',
      titre: 'Toiture',
      clientId: 'CL-002',
      statut: 'devis_envoye',
      note: 'M. Durand, toiture maison. Réfection couverture ardoise 65 m². Gouttières zinc 20 ml à changer.',
      rubriquesAttendues: ['Déplacement'],
      maj: '2026-11-18T16:40:00',
      notes: [
        { date: '2026-11-14T10:20:00', texte: 'M. Durand, toiture maison. Réfection couverture ardoise 60 m². Gouttières à voir.' },
        { date: '2026-11-17T08:45:00', texte: 'M. Durand, toiture maison. Réfection couverture ardoise 65 m². Gouttières zinc 20 ml à changer.' },
      ],
      journal: [
        { date: '2026-11-14T10:20:00', type: 'note', texte: 'Première visite : couverture estimée à 60 m², gouttières à vérifier.' },
        { date: '2026-11-17T08:45:00', type: 'note', texte: 'Note corrigée après métré : 65 m² de couverture, 20 ml de gouttières zinc.' },
        { date: '2026-11-17T09:00:00', type: 'choix', texte: 'Quantité de « Réfection couverture ardoise » : 60 → 65 m².' },
        { date: '2026-11-17T09:02:00', type: 'choix', texte: 'Ligne ajoutée : Remplacement gouttières zinc, 20 ml à 45,00 €.' },
        { date: '2026-11-18T16:30:00', type: 'devis', texte: 'Devis DV-2026-013 généré : 8 450,00 € HT.' },
        { date: '2026-11-18T16:40:00', type: 'devis', texte: 'Devis DV-2026-013 marqué comme envoyé.' },
      ],
      lignes: [
        { id: 'L1', rubrique: 'Couverture', libelle: 'Réfection couverture ardoise', qte: 65, unite: 'm²', prix: 110 },
        { id: 'L2', rubrique: 'Zinguerie', libelle: 'Remplacement gouttières zinc', qte: 20, unite: 'ml', prix: 45 },
        { id: 'L3', rubrique: 'Déplacement', libelle: 'Déplacement et échafaudage', qte: 1, unite: 'forfait', prix: 400 },
      ],
    },
    {
      id: 'CH-2026-012',
      titre: 'Remplacement du tableau électrique',
      clientId: 'CL-003',
      statut: 'a_facturer',
      note: 'Mme Perrin, remplacement du tableau électrique. Disjoncteurs à prévoir.',
      rubriquesAttendues: ['Fournitures', 'Déplacement'],
      maj: '2026-12-05T11:20:00',
      notes: [{ date: '2026-11-28T14:00:00', texte: 'Mme Perrin, remplacement du tableau électrique. Disjoncteurs à prévoir.' }],
      journal: [
        { date: '2026-11-28T14:00:00', type: 'note', texte: 'Note prise sur le chantier.' },
        { date: '2026-11-29T09:00:00', type: 'devis', texte: 'Devis généré et envoyé : 1 860,00 € HT.' },
        { date: '2026-12-05T11:20:00', type: 'devis', texte: 'Devis accepté par la cliente ; facture à émettre.' },
      ],
      lignes: [
        { id: 'L1', rubrique: 'Électricité', libelle: 'Remplacement tableau électrique', qte: 1, unite: 'u', prix: 1250 },
        { id: 'L2', rubrique: 'Fournitures', libelle: 'Disjoncteurs et peignes', qte: 1, unite: 'forfait', prix: 420 },
        { id: 'L3', rubrique: 'Déplacement', libelle: 'Déplacement', qte: 1, unite: 'forfait', prix: 190 },
      ],
    },
  ],
  devis: [
    { id: 'DV-2026-014', chantierId: 'CH-2026-014', statut: 'bloque', lignes: [], date: '2026-12-12T09:10:00' },
    {
      id: 'DV-2026-013',
      chantierId: 'CH-2026-013',
      statut: 'envoye',
      date: '2026-11-18T16:40:00',
      lignes: [
        { id: 'L1', rubrique: 'Couverture', libelle: 'Réfection couverture ardoise', qte: 65, unite: 'm²', prix: 110 },
        { id: 'L2', rubrique: 'Zinguerie', libelle: 'Remplacement gouttières zinc', qte: 20, unite: 'ml', prix: 45 },
        { id: 'L3', rubrique: 'Déplacement', libelle: 'Déplacement et échafaudage', qte: 1, unite: 'forfait', prix: 400 },
      ],
    },
  ],
  factures: [
    {
      id: 'FA-2026-001',
      chantierId: 'CH-2026-012',
      statut: 'a_emettre',
      date: '2026-12-05T11:20:00',
      lignes: [
        { id: 'L1', rubrique: 'Électricité', libelle: 'Remplacement tableau électrique', qte: 1, unite: 'u', prix: 1250 },
        { id: 'L2', rubrique: 'Fournitures', libelle: 'Disjoncteurs et peignes', qte: 1, unite: 'forfait', prix: 420 },
        { id: 'L3', rubrique: 'Déplacement', libelle: 'Déplacement', qte: 1, unite: 'forfait', prix: 190 },
      ],
    },
  ],
});
