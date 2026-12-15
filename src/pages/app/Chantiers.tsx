import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Chantier, StatutChantier } from '../../data/exemple';
import { PastilleStatut } from '../../components/PastilleStatut';
import { date, euros, pluriel, prixManquants, totalConfirme } from '../../lib/format';
import { useMeta } from '../../lib/meta';
import { useSelecteurs, useStore, rubriquesManquantes } from '../../store/store';
import { EnTete, Squelettes, useChargement, useFil, Vide } from './coque';

const FILTRES: { cle: 'tous' | StatutChantier; label: string }[] = [
  { cle: 'tous', label: 'Tous' },
  { cle: 'brouillon', label: 'Brouillon' },
  { cle: 'devis_envoye', label: 'Devis envoyé' },
  { cle: 'a_facturer', label: 'À facturer' },
  { cle: 'facture', label: 'Facturé' },
];

function Montant({ c }: { c: Chantier }) {
  const m = prixManquants(c.lignes);
  if (c.statut === 'brouillon' && m > 0) return <span className="text-[14px] font-semibold texte-alerte">{pluriel(m, 'prix à confirmer', 'prix à confirmer')}</span>;
  return <span className="mono">{euros(totalConfirme(c.lignes))} <span className="text-[12px] text-gris-fonce">HT</span></span>;
}

function MenuLigne({ c }: { c: Chantier }) {
  const [o, setO] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const { actions } = useStore();
  useEffect(() => {
    if (!o) return;
    const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setO(false); };
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setO(false);
    document.addEventListener('mousedown', f); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k); };
  }, [o]);
  const item = 'block w-full min-h-[44px] px-4 text-left text-[15px] hover:bg-pale';
  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button className="flex h-11 w-11 items-center justify-center rounded text-[20px] hover:bg-pale" aria-label={`Actions pour ${c.id}`} aria-haspopup="menu" aria-expanded={o} onClick={() => setO(!o)}>⋯</button>
      {o && (
        <div role="menu" className="absolute right-0 top-full z-30 w-44 rounded border border-encre bg-blanc py-1">
          <button role="menuitem" className={item} onClick={() => nav(`/app/chantiers/${c.id}`)}>Ouvrir</button>
          <button role="menuitem" className={item} onClick={() => { setO(false); actions.dupliquerChantier(c.id); }}>Dupliquer</button>
          <button role="menuitem" className={item} onClick={() => { setO(false); actions.archiverChantier(c.id); }}>Archiver</button>
        </div>
      )}
    </div>
  );
}

function Alertes() {
  const { etat } = useStore();
  const a = etat.alertes;
  const items: string[] = [];
  const actifs = etat.chantiers.filter((c) => !c.archive);
  const bloques = actifs.filter((c) => c.statut === 'brouillon' && (prixManquants(c.lignes) > 0 || rubriquesManquantes(c).length > 0)).length;
  const sansReponse = etat.devis.filter((d) => d.statut === 'envoye' && Date.now() - new Date(d.date).getTime() > 7 * 864e5).length;
  const aEmettre = etat.factures.filter((f) => f.statut === 'a_emettre').length;
  if (a.devisBloque && bloques) items.push(pluriel(bloques, 'devis bloqué', 'devis bloqués'));
  if (a.devisSansReponse && sansReponse) items.push(`${pluriel(sansReponse, 'devis', 'devis')} sans réponse depuis plus de 7 jours`);
  if (a.factureAEmettre && aEmettre) items.push(pluriel(aEmettre, 'facture à émettre', 'factures à émettre'));
  if (!items.length) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded border border-filet bg-blanc px-4 py-2.5 text-[14px]" role="status">
      <span className="eyebrow !tracking-[0.1em]">À traiter</span>
      {items.map((t) => <span key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-alerte" aria-hidden="true" />{t}</span>)}
    </div>
  );
}

export default function Chantiers() {
  const { etat } = useStore();
  const { nomClient } = useSelecteurs();
  const nav = useNavigate();
  const charge = useChargement();
  const [q, setQ] = useState('');
  const [filtre, setFiltre] = useState<(typeof FILTRES)[number]['cle']>('tous');
  useFil([{ label: 'Chantiers' }]);
  useMeta('Chantiers · Aplomb', 'Vos chantiers.', { noindex: true, chemin: '/app/chantiers' });

  const actifs = etat.chantiers.filter((c) => !c.archive);
  const recherche = useMemo(() => {
    const t = q.trim().toLowerCase();
    return actifs.filter((c) => !t || [c.id, c.titre, nomClient(c.clientId)].some((x) => x.toLowerCase().includes(t)));
  }, [actifs, q, nomClient]);
  const liste = recherche.filter((c) => filtre === 'tous' || c.statut === filtre);
  const compte = (k: string) => (k === 'tous' ? recherche.length : recherche.filter((c) => c.statut === k).length);

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <EnTete titre="Chantiers" sousTitre={pluriel(actifs.length, 'chantier en cours', 'chantiers en cours')}
        actions={<Link to="/app/capture" className="btn btn-osb">+ Nouvelle note</Link>} />
      <Alertes />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative lg:w-[340px]">
          <label htmlFor="q-ch" className="sr-only">Rechercher un chantier</label>
          <input id="q-ch" type="search" className="champ pl-9" placeholder="Chantier, client ou numéro" value={q} onChange={(e) => setQ(e.target.value)} />
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gris" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Filtrer par statut">
          {FILTRES.map((f) => (
            <button key={f.cle} aria-pressed={filtre === f.cle} onClick={() => setFiltre(f.cle)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded border px-3 text-[14px] font-medium ${filtre === f.cle ? 'border-encre bg-encre text-papier' : 'border-filet bg-blanc text-encre hover:border-encre'}`}>
              {f.label}<span className={`mono text-[12px] ${filtre === f.cle ? 'text-osb' : 'text-gris-fonce'}`}>{compte(f.cle)}</span>
            </button>
          ))}
        </div>
      </div>

      {charge ? <Squelettes /> : !actifs.length ? (
        <Vide texte="Aucun chantier pour l'instant. Collez une première note." action={<Link to="/app/capture" className="btn btn-osb">Nouvelle note</Link>} />
      ) : !liste.length ? (
        <Vide texte="Aucun chantier ne correspond." action={<button className="btn btn-contour" onClick={() => { setQ(''); setFiltre('tous'); }}>Effacer les filtres</button>} />
      ) : (
        <>
          <div className="carte hidden md:block">
            <table className="w-full border-collapse text-[15px]">
              <caption className="sr-only">Liste des chantiers</caption>
              <thead>
                <tr className="border-b border-encre text-left text-[13px] text-gris-fonce">
                  {['Numéro', 'Chantier', 'Client', 'Statut'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Montant HT</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Dernière mise à jour</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {liste.map((c) => (
                  <tr key={c.id} className="cursor-pointer border-b border-filet last:border-0 hover:bg-pale/50" onClick={() => nav(`/app/chantiers/${c.id}`)}>
                    <td className="mono px-4 py-3 text-[14px]">{c.id}</td>
                    <td className="px-4 py-3 font-semibold"><Link to={`/app/chantiers/${c.id}`} className="hover:underline" onClick={(e) => e.stopPropagation()}>{c.titre}</Link></td>
                    <td className="px-4 py-3">{nomClient(c.clientId)}</td>
                    <td className="px-4 py-3"><PastilleStatut chantier={c.statut} /></td>
                    <td className="px-4 py-3 text-right"><Montant c={c} /></td>
                    <td className="mono px-4 py-3 text-[14px] text-gris-fonce">{date(c.maj)}</td>
                    <td className="px-2 py-1"><MenuLigne c={c} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {liste.map((c) => (
              <li key={c.id} className="carte flex items-start">
                <Link to={`/app/chantiers/${c.id}`} className="min-w-0 flex-1 p-4">
                  <span className="mono block text-[12.5px] text-gris-fonce">{c.id} · {date(c.maj)}</span>
                  <span className="mt-0.5 block text-[17px] font-semibold leading-snug">{c.titre}</span>
                  <span className="block text-[15px] text-gris-fonce">{nomClient(c.clientId)}</span>
                  <span className="mt-3 flex flex-wrap items-center justify-between gap-2"><PastilleStatut chantier={c.statut} /><Montant c={c} /></span>
                </Link>
                <div className="pr-1 pt-2"><MenuLigne c={c} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
