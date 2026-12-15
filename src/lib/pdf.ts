/**
 * PDF des devis et factures, généré dans le navigateur (jsPDF), et envoi par e-mail :
 * partage natif avec le PDF joint quand l'appareil le permet, sinon téléchargement + brouillon d'e-mail.
 */
import { jsPDF } from 'jspdf';
import type { Ligne, Profil } from '../data/exemple';
import { date, euros, nombre, totalConfirme } from './format';

export interface DonneesDocument {
  type: 'Devis' | 'Facture';
  numero: string;
  dateIso: string;
  profil: Profil;
  client?: { nom: string; ville: string };
  chantier: string;
  lignes: Ligne[];
  mention: string;
}

// Les polices PDF standard ne connaissent pas les espaces fines insécables d'Intl.
const t = (s: string) => s.replace(/[  ]/g, ' ').replace(/[’]/g, "'");
const ENCRE: [number, number, number] = [18, 35, 63];
const GRIS: [number, number, number] = [58, 74, 99];
const ROUGE: [number, number, number] = [176, 50, 34];
const OSB: [number, number, number] = [210, 174, 122];

export function genererPdf(d: DonneesDocument): Blob {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 18, R = 192;
  let y = 18;
  pdf.setProperties({ title: `${d.type} ${d.numero}`, subject: "Document d'exemple, sans valeur", creator: 'Aplomb (démonstration)' });

  // Bandeau « exemple »
  pdf.setDrawColor(...ROUGE); pdf.setLineDashPattern([1.5, 1], 0); pdf.rect(L, y, R - L, 9);
  pdf.setLineDashPattern([], 0);
  pdf.setTextColor(...ROUGE); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9.5);
  pdf.text(t("Document d'exemple, sans valeur"), 105, y + 5.8, { align: 'center' });
  y += 18;

  // En-tête artisan / document
  pdf.setTextColor(...ENCRE); pdf.setFontSize(15); pdf.text(t(d.profil.nom), L, y);
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(...GRIS);
  [d.profil.activite, `${d.profil.email} - ${d.profil.tel}`, `SIRET ${d.profil.siret}`, d.profil.assurance]
    .forEach((l, i) => pdf.text(t(l), L, y + 6 + i * 4.6));
  pdf.setTextColor(...ENCRE); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(24);
  pdf.text(d.type, R, y + 2, { align: 'right' });
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11); pdf.text(d.numero, R, y + 9, { align: 'right' });
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(...GRIS);
  pdf.text(`Date : ${date(d.dateIso)}`, R, y + 14, { align: 'right' });
  y += 26;
  pdf.setDrawColor(...ENCRE); pdf.setLineWidth(0.5); pdf.line(L, y, R, y);
  y += 9;

  // Client / chantier
  const bloc = (x: number, titre: string, l1: string, l2?: string) => {
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8); pdf.setTextColor(...GRIS); pdf.text(titre.toUpperCase(), x, y);
    pdf.setFontSize(11); pdf.setTextColor(...ENCRE); pdf.text(t(l1), x, y + 6);
    if (l2) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5); pdf.setTextColor(...GRIS); pdf.text(t(l2), x, y + 11); }
  };
  bloc(L, 'Client', d.client?.nom ?? 'Client à préciser', d.client?.ville);
  bloc(110, 'Chantier', d.chantier);
  y += 22;

  // Tableau
  const cols = [L, 118, 134, 162, R]; // désignation | qté | unité | PU | total (alignés à droite sauf désignation)
  pdf.setFillColor(...OSB); pdf.rect(L, y - 5, R - L, 8, 'F');
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(...ENCRE);
  pdf.text('Désignation', L + 2, y); pdf.text('Qté', cols[1], y, { align: 'right' }); pdf.text('Unité', cols[1] + 4, y);
  pdf.text('PU HT', cols[3], y, { align: 'right' }); pdf.text('Total HT', R - 2, y, { align: 'right' });
  y += 9;
  pdf.setFont('helvetica', 'normal');
  for (const l of d.lignes) {
    if (y > 260) { pdf.addPage(); y = 20; }
    pdf.setFontSize(7.5); pdf.setTextColor(...GRIS); pdf.text(t(l.rubrique.toUpperCase()), L + 2, y - 3);
    pdf.setFontSize(10); pdf.setTextColor(...ENCRE);
    pdf.text(pdf.splitTextToSize(t(l.libelle), 92), L + 2, y + 1.5);
    pdf.text(t(nombre(l.qte)), cols[1], y + 1.5, { align: 'right' });
    pdf.text(t(l.unite), cols[1] + 4, y + 1.5);
    pdf.text(t(l.prix === null ? 'à confirmer' : euros(l.prix)), cols[3], y + 1.5, { align: 'right' });
    pdf.text(t(l.prix === null ? '—' : euros(l.prix * l.qte)), R - 2, y + 1.5, { align: 'right' });
    pdf.setDrawColor(195, 207, 221); pdf.setLineWidth(0.2); pdf.line(L, y + 5, R, y + 5);
    y += 11;
  }

  // Totaux
  y += 4;
  const ligneTotal = (lib: string, val: string, gras = false) => {
    pdf.setFont('helvetica', gras ? 'bold' : 'normal'); pdf.setFontSize(10.5); pdf.setTextColor(...ENCRE);
    pdf.text(t(lib), 120, y); pdf.text(t(val), R - 2, y, { align: 'right' }); y += 6.5;
  };
  ligneTotal('Total HT', euros(totalConfirme(d.lignes)), true);
  ligneTotal('TVA', 'taux à confirmer');
  pdf.setDrawColor(...ENCRE); pdf.setLineWidth(0.4); pdf.line(120, y - 3.5, R, y - 3.5); y += 1.5;
  ligneTotal('Total TTC', 'à confirmer', true);
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(...GRIS);
  pdf.text(t('Calculé une fois le taux de TVA confirmé.'), 120, y - 1.5);

  // Pied
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(...GRIS);
  pdf.text(pdf.splitTextToSize(t(`${d.mention} Règles de numérotation à vérifier avant tout usage réel.`), R - L), L, 282);
  return pdf.output('blob');
}

export const nomFichier = (d: { type: string; numero: string }) => `${d.type}-${d.numero}.pdf`;

export function telechargerBlob(nom: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nom;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export type ResultatEnvoi = 'partage' | 'brouillon' | 'annule';

/**
 * Ouvre l'envoi par e-mail avec le PDF :
 * - si l'appareil sait partager un fichier (téléphone, Mac, Windows récents) : feuille de partage, PDF joint ;
 * - sinon : le PDF est téléchargé et un brouillon d'e-mail s'ouvre (le fichier est à joindre).
 */
export async function envoyerParEmail(nom: string, blob: Blob, sujet: string, corps: string): Promise<ResultatEnvoi> {
  const fichier = new File([blob], nom, { type: 'application/pdf' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [fichier] })) {
    try {
      await nav.share({ files: [fichier], title: sujet, text: corps });
      return 'partage';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'annule';
    }
  }
  telechargerBlob(nom, blob);
  const texte = `${corps}\n\n(Le PDF « ${nom} » vient d'être téléchargé : joignez-le à ce message.)`;
  window.location.href = `mailto:?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`;
  return 'brouillon';
}
