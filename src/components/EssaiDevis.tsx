import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { euros, lireNombre } from '../lib/format';
import { donneesExemple } from '../data/exemple';
import { genererPdf, nomFichier, telechargerBlob } from '../lib/pdf';

/** Essai sur place : on confirme le prix manquant, le total suit, le devis se débloque. */
export function EssaiDevis() {
  const id = useId();
  const [saisie, setSaisie] = useState('');
  const [secoue, setSecoue] = useState(false);
  const [pret, setPret] = useState(false);
  const prix = lireNombre(saisie);
  const valide = prix !== null && prix > 0;
  const total = 456 + 756 + (valide ? prix! : 0);

  const telecharger = () => {
    const ex = donneesExemple();
    const d = {
      type: 'Devis' as const, numero: 'DV-2026-EX', dateIso: new Date().toISOString().slice(0, 10), profil: ex.profil,
      client: { nom: 'Mme Lefort', ville: 'Rennes' }, chantier: 'Salle de bain, Mme Lefort',
      lignes: [
        { id: 'e1', rubrique: 'Carrelage', libelle: 'Pose carrelage sol', qte: 12, unite: 'm²', prix: 38 },
        { id: 'e2', rubrique: 'Faïence', libelle: 'Pose faïence murs', qte: 18, unite: 'm²', prix: 42 },
        { id: 'e3', rubrique: 'Dépose', libelle: 'Dépose ancien lavabo', qte: 1, unite: 'u', prix: prix! },
      ],
      mention: "Document d'exemple, sans valeur.",
    };
    telechargerBlob(nomFichier(d), genererPdf(d));
  };

  const generer = () => {
    if (!valide) { setSecoue(false); requestAnimationFrame(() => setSecoue(true)); return; }
    setPret(true);
  };

  return (
    <div className="rounded border border-encre bg-blanc text-encre">
      <ul className="divide-y divide-filet">
        <li className="flex items-center justify-between gap-4 px-4 py-3"><span>Pose carrelage sol <span className="mono block text-[13px] text-gris-fonce">12 m² × 38,00 €</span></span><span className="mono">{euros(456)}</span></li>
        <li className="flex items-center justify-between gap-4 px-4 py-3"><span>Pose faïence murs <span className="mono block text-[13px] text-gris-fonce">18 m² × 42,00 €</span></span><span className="mono">{euros(756)}</span></li>
        <li className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${valide ? '' : 'bg-alerte-fond/60'}`}>
          <label htmlFor={id} className="font-semibold">Dépose ancien lavabo <span className="mono text-[13px] font-normal text-gris-fonce">1 u</span></label>
          <span className={`flex items-center gap-2 ${secoue ? 'secousse' : ''}`} onAnimationEnd={() => setSecoue(false)}>
            <input
              id={id} inputMode="decimal" placeholder="à confirmer" value={saisie} disabled={pret}
              onChange={(e) => setSaisie(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && generer()}
              aria-invalid={secoue} aria-describedby={`${id}-aide`}
              className={`champ mono h-10 min-h-[40px] w-[130px] text-right ${valide ? '' : 'border-alerte placeholder:font-texte placeholder:font-semibold placeholder:text-[var(--alerte-texte)]'}`}
            />
            <span aria-hidden="true">€</span>
          </span>
        </li>
      </ul>
      <div className="flex items-baseline justify-between border-t border-encre px-4 py-3">
        <span className="font-semibold">{valide ? 'Total HT' : 'Total HT partiel'}</span>
        <span className="chiffre text-[24px]" aria-live="polite">{euros(total)}</span>
      </div>
      <div className="border-t border-filet px-4 py-4">
        {pret ? (
          <div className="flex flex-col gap-3" role="status">
            <p className="whitespace-nowrap text-[17px] font-semibold">Devis prêt.</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button className="btn btn-encre" onClick={telecharger}>Télécharger le devis en PDF</button>
              <Link to="/demo" className="btn btn-contour">Essayer la démo complète</Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p id={`${id}-aide`} className="text-[14px]">{valide ? 'Tout est confirmé.' : 'Saisissez le prix de la dépose pour débloquer le devis.'}</p>
            <button className={`btn ${valide ? 'btn-encre' : 'btn-contour'}`} onClick={generer} aria-disabled={!valide}>Générer le devis</button>
          </div>
        )}
      </div>
    </div>
  );
}
