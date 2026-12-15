import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Client } from '../../data/exemple';
import { Dialogue } from '../../components/Dialogue';
import { BoutonBloque } from '../../components/Infobulle';
import { PastilleStatut } from '../../components/PastilleStatut';
import { euros, pluriel, totalConfirme } from '../../lib/format';
import { useMeta } from '../../lib/meta';
import { useStore } from '../../store/store';
import { EnTete, Squelettes, useChargement, useFil, Vide } from './coque';

const vierge = { nom: '', ville: '', email: '', tel: '' };

function FormClient({ initial, onFini }: { initial: Partial<Client>; onFini: () => void }) {
  const { actions } = useStore();
  const [f, setF] = useState({ ...vierge, ...initial });
  const [essai, setEssai] = useState(false);
  const err = {
    nom: !f.nom.trim() ? 'Indiquez le nom du client.' : '',
    ville: !f.ville.trim() ? 'Indiquez la ville.' : '',
    email: f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) ? 'Adresse e-mail invalide (ex. nom@exemple.fr).' : '',
    tel: f.tel && !/^[+\d][\d\s.]{8,}$/.test(f.tel) ? 'Numéro invalide (ex. 06 00 00 00 00).' : '',
  };
  const ok = Object.values(err).every((e) => !e);
  const champ = (k: keyof typeof vierge, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`cl-${k}`} className="etiquette">{label}</label>
      <input id={`cl-${k}`} className="champ" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={essai && !!err[k]} aria-describedby={`cl-${k}-err`} {...props} />
      {essai && err[k] && <p id={`cl-${k}-err`} className="erreur-champ">{err[k]}</p>}
    </div>
  );
  return (
    <form noValidate className="space-y-4" onSubmit={(e) => {
      e.preventDefault(); setEssai(true);
      if (ok && actions.enregistrerClient({ ...f, id: initial.id, nom: f.nom.trim(), ville: f.ville.trim() })) onFini();
    }}>
      {champ('nom', 'Nom', { autoComplete: 'name', placeholder: 'Mme Martin' })}
      {champ('ville', 'Ville', { autoComplete: 'address-level2', placeholder: 'Rennes' })}
      {champ('email', 'E-mail (exemple)', { type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'nom@exemple.fr' })}
      {champ('tel', 'Téléphone (exemple)', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '06 00 00 00 00' })}
      <p className="aide">Données d'exemple : gardées en mémoire de cet onglet seulement.</p>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn btn-contour" onClick={onFini}>Annuler</button>
        <button type="submit" className="btn btn-osb">{initial.id ? 'Enregistrer' : 'Ajouter le client'}</button>
      </div>
    </form>
  );
}

export default function Clients() {
  const { etat, actions } = useStore();
  const nav = useNavigate();
  const charge = useChargement();
  const [q, setQ] = useState('');
  const [form, setForm] = useState<Partial<Client> | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [confirmer, setConfirmer] = useState(false);
  useFil([{ label: 'Clients' }]);
  useMeta('Clients · Aplomb', 'Vos clients.', { noindex: true, chemin: '/app/clients' });

  const liste = useMemo(() => etat.clients.filter((c) => !q.trim() || `${c.nom} ${c.ville}`.toLowerCase().includes(q.trim().toLowerCase())), [etat.clients, q]);
  const chantiersDe = (id: string) => etat.chantiers.filter((c) => c.clientId === id && !c.archive);
  const d = detail ? etat.clients.find((c) => c.id === detail) : undefined;
  const dCh = d ? chantiersDe(d.id) : [];
  const dDevis = etat.devis.filter((x) => dCh.some((c) => c.id === x.chantierId));
  const dFact = etat.factures.filter((x) => dCh.some((c) => c.id === x.chantierId));

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <EnTete titre="Clients" sousTitre={pluriel(etat.clients.length, 'client', 'clients')} actions={<button className="btn btn-osb" onClick={() => setForm({})}>+ Ajouter un client</button>} />
      <div className="relative mb-4 lg:w-[340px]">
        <label htmlFor="q-cl" className="sr-only">Rechercher un client</label>
        <input id="q-cl" type="search" className="champ" placeholder="Nom ou ville" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {charge ? <Squelettes lignes={3} /> : !etat.clients.length ? (
        <Vide texte="Aucun client. Ajoutez-en un ou collez une note : le client est repris du chantier." action={<button className="btn btn-osb" onClick={() => setForm({})}>Ajouter un client</button>} />
      ) : !liste.length ? (
        <Vide texte="Aucun client ne correspond." action={<button className="btn btn-contour" onClick={() => setQ('')}>Effacer la recherche</button>} />
      ) : (
        <ul className="carte divide-y divide-filet">
          {liste.map((c) => {
            const n = chantiersDe(c.id).length;
            return (
              <li key={c.id}>
                <button className="flex min-h-[64px] w-full items-center gap-4 px-4 py-3 text-left hover:bg-pale/50" onClick={() => setDetail(c.id)}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-encre bg-pale font-titre text-[16px]" aria-hidden="true">{c.nom.replace(/^(Mme|M\.)\s*/, '').charAt(0)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{c.nom}</span>
                    <span className="block text-[14px] text-gris-fonce">{c.ville}</span>
                  </span>
                  <span className="mono text-[13px] text-gris-fonce">{pluriel(n, 'chantier', 'chantiers')}</span>
                  <span aria-hidden="true" className="text-gris">›</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialogue ouvert={!!form} onFermer={() => setForm(null)} titre={form?.id ? 'Modifier le client' : 'Ajouter un client'}>
        {form && <FormClient initial={form} onFini={() => setForm(null)} />}
      </Dialogue>

      <Dialogue ouvert={!!d && !form && !confirmer} onFermer={() => setDetail(null)} titre={d?.nom ?? ''} cote>
        {d && (
          <div className="space-y-6">
            <dl className="grid grid-cols-[90px_1fr] gap-y-2 text-[15px]">
              <dt className="text-gris-fonce">Ville</dt><dd>{d.ville}</dd>
              <dt className="text-gris-fonce">E-mail</dt><dd>{d.email ? <>{d.email} <span className="text-[12px] text-gris-fonce">(exemple)</span></> : '—'}</dd>
              <dt className="text-gris-fonce">Téléphone</dt><dd>{d.tel ? <>{d.tel} <span className="text-[12px] text-gris-fonce">(exemple)</span></> : '—'}</dd>
            </dl>
            {[
              { t: 'Chantiers', items: dCh.map((c) => ({ id: c.id, to: `/app/chantiers/${c.id}`, l: c.titre, p: <PastilleStatut chantier={c.statut} /> })) },
              { t: 'Devis', items: dDevis.map((x) => ({ id: x.id, to: x.statut === 'bloque' ? `/app/chantiers/${x.chantierId}` : `/app/devis/${x.id}`, l: euros(totalConfirme(x.lignes.length ? x.lignes : etat.chantiers.find((c) => c.id === x.chantierId)?.lignes ?? [])), p: <PastilleStatut devis={x.statut} /> })) },
              { t: 'Factures', items: dFact.map((x) => ({ id: x.id, to: `/app/factures/${x.id}`, l: euros(totalConfirme(x.lignes)), p: <PastilleStatut facture={x.statut} /> })) },
            ].map((g) => (
              <section key={g.t}>
                <h3 className="eyebrow mb-2">{g.t}</h3>
                {g.items.length ? (
                  <ul className="divide-y divide-filet border-y border-filet">
                    {g.items.map((it) => (
                      <li key={it.id}><Link to={it.to} className="flex min-h-[48px] items-center gap-3 py-2 hover:bg-pale/50">
                        <span className="mono text-[13px] text-gris-fonce">{it.id}</span><span className="flex-1 truncate">{it.l}</span>{it.p}
                      </Link></li>
                    ))}
                  </ul>
                ) : <p className="text-[14px] text-gris-fonce">Aucun.</p>}
              </section>
            ))}
            <div className="flex flex-wrap gap-2 border-t border-filet pt-4">
              <button className="btn btn-osb" onClick={() => nav(`/app/capture?client=${d.id}`)}>Nouvelle note pour ce client</button>
              <button className="btn btn-contour" onClick={() => setForm(d)}>Modifier</button>
              {dCh.length
                ? <BoutonBloque className="btn btn-contour" raison={`Impossible : ${d.nom} a ${pluriel(dCh.length, 'chantier', 'chantiers')}. Archivez-les d'abord.`}>Supprimer</BoutonBloque>
                : <button className="btn btn-contour texte-alerte" onClick={() => setConfirmer(true)}>Supprimer</button>}
            </div>
          </div>
        )}
      </Dialogue>

      <Dialogue ouvert={confirmer} onFermer={() => setConfirmer(false)} titre="Supprimer ce client ?"
        pied={<>
          <button className="btn btn-contour" onClick={() => setConfirmer(false)}>Annuler</button>
          <button className="btn btn-encre" onClick={() => { if (d) actions.supprimerClient(d.id); setConfirmer(false); setDetail(null); }}>Supprimer le client</button>
        </>}>
        <p className="text-[15px]">{d?.nom} sera retiré de la liste. Vous pourrez annuler pendant quelques secondes.</p>
      </Dialogue>
    </div>
  );
}
