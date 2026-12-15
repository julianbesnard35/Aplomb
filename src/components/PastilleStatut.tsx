import type { StatutChantier, StatutDevis, StatutFacture } from '../data/exemple';

type Style = 'neutre' | 'neutre-contour' | 'osb' | 'osb-contour' | 'alerte' | 'encre';
const STYLES: Record<Style, string> = {
  neutre: 'bg-pale text-encre border-pale',
  'neutre-contour': 'bg-transparent text-gris-fonce border-filet',
  osb: 'bg-osb text-encre border-osb',
  'osb-contour': 'bg-transparent text-encre border-osb',
  alerte: 'bg-alerte-fond texte-alerte border-alerte',
  encre: 'bg-encre text-papier border-encre',
};

export const STATUTS_CHANTIER: Record<StatutChantier, [string, Style]> = {
  brouillon: ['Brouillon', 'neutre'],
  devis_pret: ['Devis prêt', 'osb'],
  devis_envoye: ['Devis envoyé', 'osb-contour'],
  a_facturer: ['À facturer', 'osb'],
  facture: ['Facturé', 'neutre-contour'],
};
export const STATUTS_DEVIS: Record<StatutDevis, [string, Style]> = {
  bloque: ['Bloqué', 'alerte'],
  pret: ['Prêt', 'osb'],
  envoye: ['Envoyé', 'osb-contour'],
  accepte: ['Accepté', 'encre'],
};
export const STATUTS_FACTURE: Record<StatutFacture, [string, Style]> = {
  a_emettre: ['À émettre', 'osb'],
  emise: ['Émise', 'osb-contour'],
  payee: ['Payée', 'encre'],
};

export function Pastille({ libelle, style, className = '' }: { libelle: string; style: Style; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded border px-2 text-[12.5px] font-semibold leading-none ${STYLES[style]} ${className}`}>
      {style === 'alerte' && <span className="h-1.5 w-1.5 rounded-full bg-alerte" aria-hidden="true" />}
      {libelle}
    </span>
  );
}

export function PastilleStatut(p: { chantier: StatutChantier } | { devis: StatutDevis } | { facture: StatutFacture }) {
  const [l, s] = 'chantier' in p ? STATUTS_CHANTIER[p.chantier] : 'devis' in p ? STATUTS_DEVIS[p.devis] : STATUTS_FACTURE[p.facture];
  return <Pastille libelle={l} style={s} />;
}
