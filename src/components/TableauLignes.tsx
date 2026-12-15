import { useEffect, useRef, useState } from 'react';
import type { Ligne } from '../data/exemple';
import { euros, lireNombre, nombre, totalLigne } from '../lib/format';
import { Dialogue } from './Dialogue';

export const UNITES = ['m²', 'ml', 'm', 'u', 'forfait', 'jours', 'h'];
type Champ = 'rubrique' | 'libelle' | 'qte' | 'unite' | 'prix';

/* ---------- Cellule éditable en place (ordinateur) ---------- */
function Cellule({ ligne, champ, edition, setEdition, onValider, lectureSeule, classe = '' }: {
  ligne: Ligne; champ: Champ; edition: boolean; setEdition: (b: boolean) => void;
  onValider: (l: Ligne) => void; lectureSeule: boolean; classe?: string;
}) {
  const brut = ligne[champ];
  const initial = brut === null ? '' : champ === 'prix' ? String(brut).replace('.', ',') : String(brut);
  const [val, setVal] = useState(initial);
  const [invalide, setInvalide] = useState(false);
  const ref = useRef<HTMLInputElement & HTMLSelectElement>(null);
  const fini = useRef(false);
  useEffect(() => { if (edition) { fini.current = false; setVal(initial); setInvalide(false); setTimeout(() => ref.current?.focus(), 0); } }, [edition]); // eslint-disable-line react-hooks/exhaustive-deps

  const valider = () => {
    if (fini.current) return;
    if (val === initial) { fini.current = true; setEdition(false); return; }
    if (champ === 'qte' || champ === 'prix') {
      const n = lireNombre(val);
      if (champ === 'prix' && val.trim() === '') { fini.current = true; onValider({ ...ligne, prix: null }); setEdition(false); return; }
      if (n === null || n < 0 || (champ === 'qte' && n === 0)) { setInvalide(true); return; }
      fini.current = true;
      onValider({ ...ligne, [champ]: n });
    } else {
      if (!val.trim()) { setInvalide(true); return; }
      fini.current = true;
      onValider({ ...ligne, [champ]: val.trim() });
    }
    setEdition(false);
  };
  const nomChamp = { rubrique: 'Rubrique', libelle: 'Libellé', qte: 'Quantité', unite: 'Unité', prix: 'Prix unitaire' }[champ];

  if (edition) {
    const commun = {
      ref, 'aria-label': `${nomChamp}, ${ligne.libelle}`, 'aria-invalid': invalide,
      className: `champ min-h-[38px] px-2 ${champ === 'qte' || champ === 'prix' ? 'mono text-right' : ''}`,
      onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } if (e.key === 'Escape') { fini.current = true; setEdition(false); } },
      onBlur: valider,
    };
    return (
      <td className={`px-2 py-1.5 ${classe}`}>
        {champ === 'unite' ? (
          <select {...commun} value={val} onChange={(e) => setVal(e.target.value)}>
            {[...new Set([...UNITES, val])].map((u) => <option key={u}>{u}</option>)}
          </select>
        ) : (
          <input {...commun} value={val} onChange={(e) => { setVal(e.target.value); setInvalide(false); }} inputMode={champ === 'qte' || champ === 'prix' ? 'decimal' : 'text'} placeholder={champ === 'prix' ? '0,00' : ''} />
        )}
      </td>
    );
  }

  const aConfirmer = champ === 'prix' && ligne.prix === null;
  const affichage = champ === 'prix' ? (ligne.prix === null ? null : euros(ligne.prix)) : champ === 'qte' ? nombre(ligne.qte) : String(brut);
  return (
    <td className={`px-2 py-1.5 ${classe}`}>
      {lectureSeule ? (
        aConfirmer ? <span data-a-confirmer className="pastille-confirmer inline-flex h-7 items-center rounded border border-alerte bg-alerte-fond px-2 text-[13px] font-semibold texte-alerte">à confirmer</span>
          : <span className={`block px-2 py-1.5 ${champ === 'qte' || champ === 'prix' ? 'mono' : ''}`}>{affichage}</span>
      ) : (
        <button
          type="button" onClick={() => setEdition(true)}
          aria-label={aConfirmer ? `Prix à confirmer pour ${ligne.libelle} : saisir le prix` : `Modifier ${nomChamp.toLowerCase()} : ${affichage}`}
          className={aConfirmer
            ? 'pastille-confirmer inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded border border-alerte bg-alerte-fond px-2.5 text-[13px] font-semibold texte-alerte hover:bg-white'
            : `w-full rounded px-2 py-1.5 text-left hover:bg-pale ${champ === 'qte' || champ === 'prix' ? 'mono text-right' : ''}`}
        >
          {aConfirmer ? <>à confirmer <span aria-hidden="true">✎</span></> : affichage}
        </button>
      )}
    </td>
  );
}

/* ---------- Fenêtre « Modifier la ligne » (mobile) ---------- */
export function FormLigne({ initiale, onValider, onAnnuler, libelleBouton, onSupprimer }: {
  initiale: Omit<Ligne, 'id'>; onValider: (l: Omit<Ligne, 'id'>) => void; onAnnuler?: () => void; libelleBouton: string; onSupprimer?: () => void;
}) {
  const [f, setF] = useState({ ...initiale, qte: String(initiale.qte).replace('.', ','), prix: initiale.prix === null ? '' : String(initiale.prix).replace('.', ',') });
  const [essai, setEssai] = useState(false);
  const qte = lireNombre(f.qte);
  const prix = f.prix.trim() === '' ? null : lireNombre(f.prix);
  const erreurs = {
    libelle: !f.libelle.trim() ? 'Indiquez un libellé.' : '',
    qte: qte === null || qte <= 0 ? 'Saisissez une quantité supérieure à 0.' : '',
    prix: f.prix.trim() !== '' && (prix === null || prix < 0) ? 'Saisissez un prix (ex. 38,00) ou laissez vide : il sera « à confirmer ».' : '',
  };
  const ok = !erreurs.libelle && !erreurs.qte && !erreurs.prix;
  const soumettre = (e: React.FormEvent) => {
    e.preventDefault(); setEssai(true);
    if (ok) onValider({ rubrique: f.rubrique.trim() || 'Travaux', libelle: f.libelle.trim(), qte: qte!, unite: f.unite, prix });
  };
  const err = (k: keyof typeof erreurs) => essai && erreurs[k] ? <p className="erreur-champ" id={`err-${k}`}>{erreurs[k]}</p> : null;
  return (
    <form onSubmit={soumettre} noValidate className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1.6fr_90px_110px_130px]">
      <div className="col-span-1">
        <label className="etiquette" htmlFor="fl-rub">Rubrique</label>
        <input id="fl-rub" className="champ" value={f.rubrique} onChange={(e) => setF({ ...f, rubrique: e.target.value })} placeholder="Carrelage" list="rubriques-connues" />
        <datalist id="rubriques-connues">{['Carrelage', 'Faïence', 'Dépose', 'Fournitures', 'Déplacement', 'Électricité', 'Couverture', 'Plomberie', 'Durée'].map((r) => <option key={r} value={r} />)}</datalist>
      </div>
      <div className="col-span-1">
        <label className="etiquette" htmlFor="fl-lib">Libellé</label>
        <input id="fl-lib" className="champ" value={f.libelle} onChange={(e) => setF({ ...f, libelle: e.target.value })} aria-invalid={essai && !!erreurs.libelle} aria-describedby="err-libelle" />
        {err('libelle')}
      </div>
      <div>
        <label className="etiquette" htmlFor="fl-qte">Qté</label>
        <input id="fl-qte" className="champ mono" inputMode="decimal" value={f.qte} onChange={(e) => setF({ ...f, qte: e.target.value })} aria-invalid={essai && !!erreurs.qte} aria-describedby="err-qte" />
        {err('qte')}
      </div>
      <div>
        <label className="etiquette" htmlFor="fl-uni">Unité</label>
        <select id="fl-uni" className="champ" value={f.unite} onChange={(e) => setF({ ...f, unite: e.target.value })}>
          {UNITES.map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>
      <div className="col-span-2 sm:col-span-1">
        <label className="etiquette" htmlFor="fl-prix">Prix unitaire HT</label>
        <input id="fl-prix" className="champ mono" inputMode="decimal" value={f.prix} onChange={(e) => setF({ ...f, prix: e.target.value })} placeholder="à confirmer" aria-invalid={essai && !!erreurs.prix} aria-describedby="err-prix" />
        {err('prix')}
      </div>
      <div className="col-span-2 flex flex-wrap items-center justify-end gap-2 pt-1 sm:col-span-5">
        {onSupprimer && <button type="button" className="btn btn-discret mr-auto texte-alerte" onClick={onSupprimer}>Supprimer la ligne</button>}
        {onAnnuler && <button type="button" className="btn btn-contour" onClick={onAnnuler}>Annuler</button>}
        <button type="submit" className="btn btn-osb">{libelleBouton}</button>
      </div>
    </form>
  );
}

/* ---------- Tableau ---------- */
export function TableauLignes({ lignes, onModifier, onSupprimer, lectureSeule = false, anim = false }: {
  lignes: Ligne[]; onModifier: (l: Ligne) => void; onSupprimer: (id: string) => void; lectureSeule?: boolean; anim?: boolean;
}) {
  const [edition, setEdition] = useState<{ id: string; champ: Champ } | null>(null);
  const [mobile, setMobile] = useState<Ligne | null>(null);
  const delai = (i: number) => (anim ? { animationDelay: `${450 + i * 120}ms` } : undefined);
  const classeAnim = anim ? 'entree-ligne' : '';

  return (
    <>
      {/* Ordinateur : tableau */}
      <div className="carte hidden overflow-x-auto md:block">
        <table className="w-full min-w-[600px] border-collapse text-[15px]">
          <caption className="sr-only">Lignes du chantier. Cliquez sur une cellule pour la modifier.</caption>
          <thead>
            <tr className="border-b border-encre text-left text-[13px] text-gris-fonce">
              <th scope="col" className="px-4 py-3 font-semibold">Rubrique</th>
              <th scope="col" className="px-4 py-3 font-semibold">Libellé</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Qté</th>
              <th scope="col" className="px-4 py-3 font-semibold">Unité</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Prix unitaire</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Total HT</th>
              {!lectureSeule && <th scope="col" className="w-12 px-2 py-3"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, i) => {
              const t = totalLigne(l);
              const cell = (champ: Champ, classe?: string) => (
                <Cellule ligne={l} champ={champ} classe={classe} lectureSeule={lectureSeule}
                  edition={edition?.id === l.id && edition.champ === champ}
                  setEdition={(b) => setEdition(b ? { id: l.id, champ } : null)}
                  onValider={onModifier} />
              );
              return (
                <tr key={l.id} className={`border-b border-filet last:border-b-0 ${l.prix === null ? 'bg-alerte-fond/40' : ''} ${classeAnim}`} style={delai(i)}>
                  {cell('rubrique', 'w-[16%] font-semibold')}
                  {cell('libelle')}
                  {cell('qte', 'w-[9%] text-right')}
                  {cell('unite', 'w-[10%]')}
                  {cell('prix', 'w-[16%] text-right')}
                  <td className="mono w-[14%] px-4 py-1.5 text-right">{t === null ? <span className="text-gris">—</span> : euros(t)}</td>
                  {!lectureSeule && (
                    <td className="px-2 py-1.5 text-right">
                      <button className="flex h-9 w-9 items-center justify-center rounded text-gris-fonce hover:bg-alerte-fond hover:text-[var(--alerte-texte)]" onClick={() => onSupprimer(l.id)} aria-label={`Supprimer la ligne ${l.libelle}`}>
                        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile : liste */}
      <ul className="carte divide-y divide-filet md:hidden">
        {lignes.map((l, i) => {
          const t = totalLigne(l);
          const contenu = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-gris-fonce">{l.rubrique}</span>
                <span className="block font-semibold">{l.libelle}</span>
                <span className="mono mt-0.5 block text-[13.5px] text-gris-fonce">
                  {nombre(l.qte)} {l.unite} × {l.prix === null ? <span className="pastille-confirmer ml-1 inline-flex h-6 items-center rounded border border-alerte bg-alerte-fond px-1.5 font-texte text-[12.5px] font-semibold texte-alerte">à confirmer</span> : euros(l.prix)}
                </span>
              </span>
              <span className="mono shrink-0 text-right">{t === null ? '—' : euros(t)}</span>
            </>
          );
          return (
            <li key={l.id} className={classeAnim} style={delai(i)}>
              {lectureSeule ? <div className="flex items-start gap-3 px-4 py-3">{contenu}</div> : (
                <button className="flex min-h-[64px] w-full items-start gap-3 px-4 py-3 text-left" onClick={() => setMobile(l)} aria-label={`Modifier la ligne ${l.libelle}`}>{contenu}</button>
              )}
            </li>
          );
        })}
      </ul>

      <Dialogue ouvert={!!mobile} onFermer={() => setMobile(null)} titre="Modifier la ligne">
        {mobile && (
          <FormLigne
            initiale={mobile} libelleBouton="Enregistrer la ligne"
            onValider={(l) => { onModifier({ ...l, id: mobile.id }); setMobile(null); }}
            onSupprimer={() => { onSupprimer(mobile.id); setMobile(null); }}
          />
        )}
      </Dialogue>
    </>
  );
}
