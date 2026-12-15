/** Listes Devis et Factures, et aperçu de document (devis ou facture). */
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import type { Ligne } from '../../data/exemple';
import { PastilleStatut } from '../../components/PastilleStatut';
import { BoutonBloque } from '../../components/Infobulle';
import { csvLignes, telecharger } from '../../lib/csv';
import { envoyerParEmail, genererPdf, nomFichier, telechargerBlob, type DonneesDocument } from '../../lib/pdf';
import { date, euros, lireNombre, nombre, totalConfirme } from '../../lib/format';
import { UNITES } from '../../components/TableauLignes';
import { useMeta } from '../../lib/meta';
import { useSelecteurs, useStore } from '../../store/store';
import { useToast } from '../../store/toast';
import { EnTete, Squelettes, useChargement, useFil, Vide, T1 } from './coque';

type Filtre<T extends string> = { cle: T | 'tous'; label: string };

function Filtres<T extends string>({ filtres, actif, onChange, compte }: { filtres: Filtre<T>[]; actif: string; onChange: (k: T | 'tous') => void; compte: (k: string) => number }) {
  return (
    <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Filtrer par statut">
      {filtres.map((f) => (
        <button key={f.cle} aria-pressed={actif === f.cle} onClick={() => onChange(f.cle)}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded border px-3 text-[14px] font-medium ${actif === f.cle ? 'border-encre bg-encre text-papier' : 'border-filet bg-blanc hover:border-encre'}`}>
          {f.label}<span className={`mono text-[12px] ${actif === f.cle ? 'text-osb' : 'text-gris-fonce'}`}>{compte(f.cle)}</span>
        </button>
      ))}
    </div>
  );
}

function ListeDocs({ items, entetes }: { items: { id: string; to: string; chantier: string; client: string; pastille: React.ReactNode; montant: React.ReactNode }[]; entetes: string }) {
  const nav = useNavigate();
  return (
    <>
      <div className="carte hidden md:block">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">{entetes}</caption>
          <thead><tr className="border-b border-encre text-left text-[13px] text-gris-fonce">
            {['Numéro', 'Chantier', 'Client', 'Statut'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}
            <th scope="col" className="px-4 py-3 text-right font-semibold">Montant HT</th>
          </tr></thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="cursor-pointer border-b border-filet last:border-0 hover:bg-pale/50" onClick={() => nav(it.to)}>
                <td className="mono px-4 py-3 text-[14px]"><Link to={it.to} onClick={(e) => e.stopPropagation()} className="hover:underline">{it.id}</Link></td>
                <td className="px-4 py-3 font-semibold">{it.chantier}</td>
                <td className="px-4 py-3">{it.client}</td>
                <td className="px-4 py-3">{it.pastille}</td>
                <td className="px-4 py-3 text-right">{it.montant}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {items.map((it) => (
          <li key={it.id}><Link to={it.to} className="carte block p-4">
            <span className="mono block text-[12.5px] text-gris-fonce">{it.id}</span>
            <span className="block text-[17px] font-semibold">{it.chantier}</span>
            <span className="block text-[15px] text-gris-fonce">{it.client}</span>
            <span className="mt-3 flex items-center justify-between gap-2">{it.pastille}{it.montant}</span>
          </Link></li>
        ))}
      </ul>
    </>
  );
}

export function ListeDevis() {
  const { etat } = useStore();
  const { chantier, nomClient } = useSelecteurs();
  const charge = useChargement();
  const [f, setF] = useState<string>('tous');
  useFil([{ label: 'Devis' }]);
  useMeta('Devis · Aplomb', 'Vos devis.', { noindex: true, chemin: '/app/devis' });
  const tous = etat.devis.filter((d) => !chantier(d.chantierId)?.archive);
  const liste = tous.filter((d) => f === 'tous' || d.statut === f);
  const items = liste.map((d) => {
    const c = chantier(d.chantierId);
    const bloque = d.statut === 'bloque';
    const lignes = bloque ? c?.lignes ?? [] : d.lignes;
    return {
      id: d.id, to: bloque ? `/app/chantiers/${d.chantierId}` : `/app/devis/${d.id}`, chantier: c?.titre ?? '—', client: nomClient(c?.clientId ?? ''),
      pastille: <PastilleStatut devis={d.statut} />,
      montant: <span className="mono">{bloque && <span className="mr-1 font-texte text-[12px] text-gris-fonce">partiel</span>}{euros(totalConfirme(lignes))} <span className="text-[12px] text-gris-fonce">HT</span></span>,
    };
  });
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <EnTete titre="Devis" sousTitre="Un devis bloqué attend vos prix ; rien ne part sans votre validation." />
      <Filtres filtres={[{ cle: 'tous', label: 'Tous' }, { cle: 'bloque', label: 'Bloqués' }, { cle: 'pret', label: 'Prêts' }, { cle: 'envoye', label: 'Envoyés' }, { cle: 'accepte', label: 'Acceptés' }]}
        actif={f} onChange={setF} compte={(k) => (k === 'tous' ? tous.length : tous.filter((d) => d.statut === k).length)} />
      {charge ? <Squelettes lignes={2} /> : !tous.length ? (
        <Vide texte="Aucun devis pour l'instant. Rangez une note puis générez le devis depuis la fiche chantier." action={<Link to="/app/capture" className="btn btn-osb">Nouvelle note</Link>} />
      ) : !items.length ? (
        <Vide texte="Aucun devis ne correspond." action={<button className="btn btn-contour" onClick={() => setF('tous')}>Effacer les filtres</button>} />
      ) : <ListeDocs items={items} entetes="Liste des devis" />}
    </div>
  );
}

export function ListeFactures() {
  const { etat } = useStore();
  const { chantier, nomClient } = useSelecteurs();
  const charge = useChargement();
  const [f, setF] = useState<string>('tous');
  useFil([{ label: 'Factures' }]);
  useMeta('Factures · Aplomb', 'Vos factures.', { noindex: true, chemin: '/app/factures' });
  const tous = etat.factures;
  const items = tous.filter((x) => f === 'tous' || x.statut === f).map((x) => {
    const c = chantier(x.chantierId);
    return { id: x.id, to: `/app/factures/${x.id}`, chantier: c ? `${c.titre} (${c.id})` : x.chantierId, client: nomClient(c?.clientId ?? ''), pastille: <PastilleStatut facture={x.statut} />, montant: <span className="mono">{euros(totalConfirme(x.lignes))} <span className="text-[12px] text-gris-fonce">HT</span></span> };
  });
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <EnTete titre="Factures" />
      <div className="mb-5 flex gap-3 rounded border border-encre bg-blanc p-4 text-[15px]">
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-osb ring-1 ring-encre" aria-hidden="true" />
        <p>Dans cette version, Aplomb prépare votre facture et l'exporte en PDF et CSV. Vous la déposez vous-même sur votre plateforme de facturation.</p>
      </div>
      <Filtres filtres={[{ cle: 'tous', label: 'Toutes' }, { cle: 'a_emettre', label: 'À émettre' }, { cle: 'emise', label: 'Émises' }, { cle: 'payee', label: 'Payées' }]}
        actif={f} onChange={setF} compte={(k) => (k === 'tous' ? tous.length : tous.filter((x) => x.statut === k).length)} />
      {charge ? <Squelettes lignes={2} /> : !tous.length ? (
        <Vide texte="Aucune facture pour l'instant. Elles se créent depuis un devis accepté." action={<Link to="/app/devis" className="btn btn-osb">Voir les devis</Link>} />
      ) : !items.length ? (
        <Vide texte="Aucune facture ne correspond." action={<button className="btn btn-contour" onClick={() => setF('tous')}>Effacer les filtres</button>} />
      ) : <ListeDocs items={items} entetes="Liste des factures" />}
      <p className="mt-4 text-[13px] text-gris-fonce">Règles de numérotation à vérifier avant tout usage réel.</p>
    </div>
  );
}

/* ---------- Aperçu de document ---------- */
function Document({ type, numero, dateIso, client, chantier, lignes }: { type: 'Devis' | 'Facture'; numero: string; dateIso: string; client?: { nom: string; ville: string }; chantier: string; lignes: Ligne[] }) {
  const { etat } = useStore();
  const p = etat.profil;
  const total = totalConfirme(lignes);
  return (
    <article className="document-imprimable mx-auto max-w-[820px] rounded border border-filet bg-white p-4 sm:p-10" aria-label={`${type} ${numero}`}>
      <div className="mb-6 rounded border border-dashed border-alerte px-3 py-2 text-center text-[13px] font-semibold texte-alerte">Document d'exemple, sans valeur</div>
      <header className="flex flex-col justify-between gap-6 border-b border-encre pb-6 sm:flex-row">
        <div>
          <p className="font-titre text-[22px]">{p.nom}</p>
          <p className="text-[14px] text-gris-fonce">{p.activite}</p>
          <p className="mt-2 text-[13px] text-gris-fonce">{p.email} · {p.tel}</p>
          <p className="mono text-[12px] text-gris-fonce">SIRET {p.siret}</p>
          <p className="text-[12px] text-gris-fonce">{p.assurance}</p>
        </div>
        <div className="sm:text-right">
          <p className="font-titre text-[34px] leading-none">{type}</p>
          <p className="mono mt-2 text-[14px]">{numero}</p>
          <p className="text-[13px] text-gris-fonce">Date : {date(dateIso)}</p>
        </div>
      </header>
      <div className="grid gap-4 py-6 sm:grid-cols-2">
        <div><p className="eyebrow">Client</p><p className="mt-1 font-semibold">{client?.nom ?? 'Client à préciser'}</p><p className="text-[14px] text-gris-fonce">{client?.ville}</p></div>
        <div><p className="eyebrow">Chantier</p><p className="mt-1 font-semibold">{chantier}</p></div>
      </div>
      <table className="w-full border-collapse text-[14px]">
        <thead><tr className="border-y border-encre text-left text-[12.5px]">
          <th scope="col" className="py-2 pr-2 font-semibold">Désignation</th>
          <th scope="col" className="hidden px-2 py-2 text-right font-semibold sm:table-cell">Qté</th>
          <th scope="col" className="hidden px-2 py-2 font-semibold sm:table-cell">Unité</th>
          <th scope="col" className="hidden px-2 py-2 text-right font-semibold sm:table-cell">PU HT</th>
          <th scope="col" className="py-2 pl-2 text-right font-semibold">Total HT</th>
        </tr></thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.id} className="border-b border-filet align-top">
              <td className="py-2.5 pr-2"><span className="block text-[11.5px] uppercase tracking-[0.08em] text-gris-fonce">{l.rubrique}</span>{l.libelle}
                <span className="mono mt-0.5 block text-[12.5px] text-gris-fonce sm:hidden">{nombre(l.qte)} {l.unite} × {l.prix === null ? 'à confirmer' : euros(l.prix)}</span></td>
              <td className="mono hidden px-2 py-2.5 text-right sm:table-cell">{nombre(l.qte)}</td>
              <td className="hidden px-2 py-2.5 sm:table-cell">{l.unite}</td>
              <td className="mono hidden px-2 py-2.5 text-right sm:table-cell">{l.prix === null ? 'à confirmer' : euros(l.prix)}</td>
              <td className="mono whitespace-nowrap py-2.5 pl-2 text-right">{l.prix === null ? '—' : euros(l.prix * l.qte)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto mt-6 max-w-[340px] space-y-2 text-[15px]">
        <div className="flex justify-between gap-4"><dt>Total HT</dt><dd className="mono">{euros(total)}</dd></div>
        <div className="flex justify-between gap-4 text-gris-fonce"><dt>TVA</dt><dd>taux à confirmer</dd></div>
        <div className="flex justify-between gap-4 border-t border-encre pt-2 font-semibold"><dt>Total TTC</dt><dd className="text-right">à calculer après confirmation de la TVA</dd></div>
      </dl>
      <p className="mt-8 border-t border-filet pt-4 text-[12.5px] text-gris-fonce">{etat.documents.mentionDevis} Règles de numérotation à vérifier avant tout usage réel.</p>
    </article>
  );
}

/** Boutons PDF et e-mail communs aux devis et factures. */
function usePdf(d: DonneesDocument, sujet: string, corps: string) {
  const { toast } = useToast();
  const nom = nomFichier(d);
  return {
    telecharger: () => { telechargerBlob(nom, genererPdf(d)); toast('Fichier prêt'); },
    envoyer: async () => {
      const r = await envoyerParEmail(nom, genererPdf(d), sujet, corps);
      if (r === 'partage') toast('PDF transmis à votre messagerie');
      if (r === 'brouillon') toast('PDF téléchargé : joignez-le au brouillon qui s’ouvre');
    },
  };
}

function BoutonsPdf({ doc, sujet, corps, libellePdf }: { doc: DonneesDocument; sujet: string; corps: string; libellePdf: string }) {
  const a = usePdf(doc, sujet, corps);
  return (
    <>
      <button className="btn btn-osb btn-petit" onClick={a.telecharger}>{libellePdf}</button>
      <button className="btn btn-contour btn-petit" onClick={a.envoyer}>Envoyer par e-mail</button>
    </>
  );
}

function BarreActions({ children }: { children: React.ReactNode }) {
  return <div className="no-print mx-auto mb-5 flex max-w-[820px] flex-wrap gap-2">{children}</div>;
}

/* ---------- Édition du devis en un clic ---------- */
type Brouillon = { id: string; rubrique: string; libelle: string; qte: string; unite: string; prix: string };
const versBrouillon = (l: Ligne): Brouillon => ({ ...l, qte: String(l.qte).replace('.', ','), prix: l.prix === null ? '' : String(l.prix).replace('.', ',') });

function EditeurDevis({ lignes, onEnregistrer, onAnnuler }: { lignes: Ligne[]; onEnregistrer: (l: Ligne[]) => void; onAnnuler: () => void }) {
  const [b, setB] = useState<Brouillon[]>(() => lignes.map(versBrouillon));
  const [essai, setEssai] = useState(false);
  const maj = (i: number, k: keyof Brouillon, v: string) => setB((x) => x.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const lu = b.map((l) => ({ ...l, q: lireNombre(l.qte), p: lireNombre(l.prix) }));
  const invalide = (l: (typeof lu)[number]) => !l.libelle.trim() || l.q === null || l.q <= 0 || l.p === null || l.p < 0;
  const total = lu.reduce((s2, l) => s2 + (l.q ?? 0) * (l.p ?? 0), 0);
  const enregistrer = () => {
    setEssai(true);
    if (!b.length || lu.some(invalide)) return;
    onEnregistrer(lu.map((l) => ({ id: l.id, rubrique: l.rubrique.trim() || 'Travaux', libelle: l.libelle.trim(), qte: l.q!, unite: l.unite, prix: l.p! })));
  };
  const champ = 'champ min-h-[40px] px-2';
  return (
    <div className="no-print mx-auto max-w-[820px] rounded border-[1.5px] border-encre bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[22px]">Modifier le devis</h2>
        <p className="text-[13.5px] text-gris-fonce">Chaque changement est consigné dans le compte rendu du chantier.</p>
      </div>
      <ul className="space-y-3">
        {lu.map((l, i) => (
          <li key={l.id} className={`grid grid-cols-2 gap-2 rounded border p-3 sm:grid-cols-[1fr_2fr_80px_100px_120px_40px] sm:items-end ${essai && invalide(l) ? 'border-alerte bg-alerte-fond/40' : 'border-filet'}`}>
            <label className="text-[12px] font-semibold text-gris-fonce">Rubrique<input className={champ} value={l.rubrique} onChange={(e) => maj(i, 'rubrique', e.target.value)} /></label>
            <label className="text-[12px] font-semibold text-gris-fonce">Libellé<input className={champ} value={l.libelle} onChange={(e) => maj(i, 'libelle', e.target.value)} aria-invalid={essai && !l.libelle.trim()} /></label>
            <label className="text-[12px] font-semibold text-gris-fonce">Qté<input className={`${champ} mono text-right`} inputMode="decimal" value={l.qte} onChange={(e) => maj(i, 'qte', e.target.value)} aria-invalid={essai && (l.q === null || l.q <= 0)} /></label>
            <label className="text-[12px] font-semibold text-gris-fonce">Unité<select className={champ} value={l.unite} onChange={(e) => maj(i, 'unite', e.target.value)}>{[...new Set([...UNITES, l.unite])].map((u) => <option key={u}>{u}</option>)}</select></label>
            <label className="text-[12px] font-semibold text-gris-fonce">PU HT (€)<input className={`${champ} mono text-right`} inputMode="decimal" value={l.prix} placeholder="à saisir" onChange={(e) => maj(i, 'prix', e.target.value)} aria-invalid={essai && (l.p === null || l.p < 0)} /></label>
            <button className="flex h-10 w-10 items-center justify-center self-end rounded text-gris-fonce hover:bg-alerte-fond hover:text-[var(--alerte-texte)]" onClick={() => setB((x) => x.filter((_, j) => j !== i))} aria-label={`Retirer ${l.libelle}`}>×</button>
          </li>
        ))}
      </ul>
      <button className="btn btn-discret mt-3" onClick={() => setB((x) => [...x, { id: `L${Date.now().toString(36)}`, rubrique: '', libelle: '', qte: '1', unite: 'u', prix: '' }])}>+ Ajouter une ligne</button>
      {essai && lu.some(invalide) && <p className="erreur-champ mt-2">Chaque ligne doit avoir un libellé, une quantité et un prix. Aplomb n'invente aucun prix.</p>}
      <div className="mt-4 flex flex-col gap-3 border-t border-encre pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">Nouveau total HT : <span className="chiffre text-[20px]">{euros(total)}</span></p>
        <div className="flex gap-2">
          <button className="btn btn-contour" onClick={onAnnuler}>Annuler</button>
          <button className="btn btn-osb" onClick={enregistrer}>Enregistrer les modifications</button>
        </div>
      </div>
    </div>
  );
}

export function ApercuDevis() {
  const { id = '' } = useParams();
  const { etat, actions } = useStore();
  const { chantier, client } = useSelecteurs();
  const nav = useNavigate();
  const d = etat.devis.find((x) => x.id === id);
  const c = d ? chantier(d.chantierId) : undefined;
  const cl = c ? client(c.clientId) : undefined;
  const [edition, setEdition] = useState(false);
  useFil([{ label: 'Devis', to: '/app/devis' }, { label: id }]);
  useMeta(`Devis ${id} · Aplomb`, 'Aperçu de devis.', { noindex: true, chemin: `/app/devis/${id}` });
  if (d?.statut === 'bloque') return <Navigate to={`/app/chantiers/${d.chantierId}`} replace />;
  if (!d || !c) return <div className="px-4 py-8 lg:px-8"><Vide texte={`Le devis ${id} n'existe pas.`} action={<Link to="/app/devis" className="btn btn-osb">Retour aux devis</Link>} /></div>;

  const sujet = `Devis ${d.id} : ${c.titre}`;
  const corps = `Bonjour ${cl?.nom ?? ''},\n\nVeuillez trouver ci-joint le devis ${d.id} pour le chantier « ${c.titre} », d'un montant de ${euros(totalConfirme(d.lignes))} HT.\n\nJe reste à votre disposition pour toute question.\n\n${etat.profil.nom}`;
  return (
    <div className="px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <div className="no-print mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><T1 className="text-[30px]">Devis {d.id}</T1><PastilleStatut devis={d.statut} /></div>
        <Link to="/app/devis" className="lien text-[14px] text-gris-fonce">← Tous les devis</Link>
      </div>
      <BarreActions>
        <BoutonsPdf doc={{ type: 'Devis', numero: d.id, dateIso: d.date, profil: etat.profil, client: cl, chantier: `${c.titre} (${c.id})`, lignes: d.lignes, mention: etat.documents.mentionDevis }} sujet={sujet} corps={corps} libellePdf="Télécharger le PDF" />
        {d.statut === 'pret' && <button className="btn btn-contour btn-petit" onClick={() => actions.statutDevis(d.id, 'envoye')}>Marquer comme envoyé</button>}
        {d.statut === 'envoye' && <button className="btn btn-contour btn-petit" onClick={() => actions.statutDevis(d.id, 'accepte')}>Marquer comme accepté</button>}
        {d.statut === 'pret' && <BoutonBloque className="btn btn-contour btn-petit" raison="Marquez d'abord le devis comme envoyé.">Marquer comme accepté</BoutonBloque>}
        {d.statut === 'accepte' && <button className="btn btn-encre btn-petit" onClick={() => { const fid = actions.creerFacture(c.id, d.id); if (fid) nav(`/app/factures/${fid}`); }}>Créer la facture</button>}
        <button className="btn btn-encre btn-petit" onClick={() => setEdition(true)} disabled={edition}>Modifier le devis</button>
        <button className="btn btn-contour btn-petit" onClick={() => { const nid = actions.dupliquerDevis(d.id); if (nid) nav(`/app/devis/${nid}`); }}>Dupliquer</button>
      </BarreActions>
      <p className="no-print mx-auto mb-5 max-w-[820px] text-[13.5px] text-gris-fonce">Vous relisez, vous envoyez : l'envoi se fait depuis votre propre messagerie, avec le PDF joint.</p>
      {edition
        ? <EditeurDevis lignes={d.lignes} onAnnuler={() => setEdition(false)} onEnregistrer={(l) => { if (actions.modifierDevis(d.id, l)) setEdition(false); }} />
        : <Document type="Devis" numero={d.id} dateIso={d.date} client={cl} chantier={`${c.titre} (${c.id})`} lignes={d.lignes} />}
      <p className="no-print mx-auto mt-4 max-w-[820px] text-[13.5px] text-gris-fonce">Version {d.version ?? 1} du devis. <Link className="lien" to={`/app/chantiers/${c.id}`}>Voir le compte rendu du chantier</Link></p>
    </div>
  );
}

export function ApercuFacture() {
  const { id = '' } = useParams();
  const { etat, actions } = useStore();
  const { chantier, client } = useSelecteurs();
  const { toast } = useToast();
  const nav = useNavigate();
  const f = etat.factures.find((x) => x.id === id);
  const c = f ? chantier(f.chantierId) : undefined;
  const cl = c ? client(c.clientId) : undefined;
  useFil([{ label: 'Factures', to: '/app/factures' }, { label: id }]);
  useMeta(`Facture ${id} · Aplomb`, 'Aperçu de facture.', { noindex: true, chemin: `/app/factures/${id}` });
  if (!f) return <div className="px-4 py-8 lg:px-8"><Vide texte={`La facture ${id} n'existe pas.`} action={<Link to="/app/factures" className="btn btn-osb">Retour aux factures</Link>} /></div>;

  const exporterCsv = () => {
    const csv = csvLignes([['Facture', f.id], ['Client', cl?.nom ?? ''], ['Chantier', c ? `${c.titre} (${c.id})` : f.chantierId], ['Date', date(f.date)], ['Mention', "Document d'exemple, sans valeur"]], f.lignes);
    telecharger(`${f.id}.csv`, csv);
    toast('Fichier prêt');
  };
  return (
    <div className="px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <div className="no-print mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><T1 className="text-[30px]">Facture {f.id}</T1><PastilleStatut facture={f.statut} /></div>
        <Link to="/app/factures" className="lien text-[14px] text-gris-fonce">← Toutes les factures</Link>
      </div>
      <BarreActions>
        <BoutonsPdf doc={{ type: 'Facture', numero: f.id, dateIso: f.date, profil: etat.profil, client: cl, chantier: c ? `${c.titre} (${c.id})` : f.chantierId, lignes: f.lignes, mention: etat.documents.mentionDevis }}
          sujet={`Facture ${f.id}${c ? ` : ${c.titre}` : ''}`}
          corps={`Bonjour ${cl?.nom ?? ''},\n\nVeuillez trouver ci-joint la facture ${f.id}, d'un montant de ${euros(totalConfirme(f.lignes))} HT.\n\nBien cordialement,\n\n${etat.profil.nom}`}
          libellePdf="Exporter en PDF" />
        <button className="btn btn-contour btn-petit" onClick={exporterCsv}>Exporter en CSV</button>
        {f.statut === 'a_emettre' && <button className="btn btn-contour btn-petit" onClick={() => actions.statutFacture(f.id, 'emise')}>Marquer comme émise</button>}
        {f.statut === 'a_emettre' && <BoutonBloque className="btn btn-contour btn-petit" raison="Marquez d'abord la facture comme émise.">Marquer comme payée</BoutonBloque>}
        {f.statut === 'emise' && <button className="btn btn-contour btn-petit" onClick={() => actions.statutFacture(f.id, 'payee')}>Marquer comme payée</button>}
        <button className="btn btn-contour btn-petit" onClick={() => { const nid = actions.dupliquerFacture(f.id); if (nid) nav(`/app/factures/${nid}`); }}>Dupliquer</button>
      </BarreActions>
      <p className="no-print mx-auto mb-5 max-w-[820px] text-[13.5px] text-gris-fonce">Vous déposez vous-même la facture sur votre plateforme de facturation : Aplomb ne transmet rien.</p>
      <Document type="Facture" numero={f.id} dateIso={f.date} client={cl} chantier={c ? `${c.titre} (${c.id})` : f.chantierId} lignes={f.lignes} />
    </div>
  );
}
