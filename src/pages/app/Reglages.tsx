import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dialogue } from '../../components/Dialogue';
import { lireNombre } from '../../lib/format';
import { useMeta } from '../../lib/meta';
import { useStore } from '../../store/store';
import { useToast } from '../../store/toast';
import { CONTACT_EMAIL } from '../../config';
import { useFil, T1 } from './coque';

const SECTIONS = [
  ['profil', 'Profil de l’artisan'], ['documents', 'Documents'], ['alertes', 'Alertes'],
  ['compte', 'Compte'], ['donnees', 'Données de démonstration'], ['a-propos', 'À propos'],
] as const;

function Section({ id, titre, children, pied }: { id: string; titre: string; children: ReactNode; pied?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className="carte scroll-mt-4">
      <h2 id={`t-${id}`} className="border-b border-filet px-5 py-4 text-[22px]">{titre}</h2>
      <div className="space-y-4 px-5 py-5">{children}</div>
      {pied && <div className="flex justify-end border-t border-filet px-5 py-3">{pied}</div>}
    </section>
  );
}
const Champ = ({ id, label, children, aide }: { id: string; label: string; children: ReactNode; aide?: string }) => (
  <div><label htmlFor={id} className="etiquette">{label}</label>{children}{aide && <p className="aide">{aide}</p>}</div>
);
const Enregistrer = ({ actif, onClick }: { actif: boolean; onClick: () => void }) => (
  <button className="btn btn-osb btn-petit" disabled={!actif} title={actif ? undefined : 'Rien n’a changé'} onClick={onClick}>Enregistrer</button>
);
function Interrupteur({ id, label, valeur, onChange }: { id: string; label: string; valeur: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex min-h-[44px] items-center justify-between gap-4">
      <label htmlFor={id} className="text-[15px]">{label}</label>
      <button id={id} role="switch" aria-checked={valeur} onClick={() => onChange(!valeur)}
        className={`relative h-7 w-12 shrink-0 rounded-full border border-encre transition-colors ${valeur ? 'bg-osb' : 'bg-pale'}`}>
        <span className={`absolute top-[3px] h-5 w-5 rounded-full border border-encre bg-blanc transition-[left] duration-200 ${valeur ? 'left-[23px]' : 'left-[3px]'}`} />
      </button>
    </div>
  );
}

export default function Reglages() {
  const { etat, actions } = useStore();
  const { toast } = useToast();
  const nav = useNavigate();
  useFil([{ label: 'Réglages' }]);
  useMeta('Réglages · Aplomb', 'Réglages.', { noindex: true, chemin: '/app/reglages' });

  const [profil, setProfil] = useState(etat.profil);
  const [nouveauMetier, setNouveauMetier] = useState('');
  const [docs, setDocs] = useState({ ...etat.documents, tauxHoraire: String(etat.documents.tauxHoraire) });
  const [alertes, setAlertes] = useState(etat.alertes);
  const [mdp, setMdp] = useState({ actuel: '', nouveau: '', confirmation: '' });
  const [mdpEssai, setMdpEssai] = useState(false);
  const [reset, setReset] = useState(false);

  const profilModifie = JSON.stringify(profil) !== JSON.stringify(etat.profil);
  const taux = lireNombre(docs.tauxHoraire);
  const docsModifies = JSON.stringify({ ...docs, tauxHoraire: taux }) !== JSON.stringify(etat.documents);
  const alertesModifiees = JSON.stringify(alertes) !== JSON.stringify(etat.alertes);
  const errMdp = {
    actuel: !mdp.actuel ? 'Saisissez votre mot de passe actuel.' : '',
    nouveau: mdp.nouveau.length < 12 ? 'Au moins 12 caractères.' : '',
    confirmation: mdp.confirmation !== mdp.nouveau ? 'Les deux mots de passe ne correspondent pas.' : '',
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-5 lg:px-8 lg:pb-10 lg:pt-7">
      <T1 className="mb-6 text-[32px] sm:text-[40px]">Réglages</T1>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Sections des réglages" className="lg:sticky lg:top-6 lg:self-start">
          <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:block lg:space-y-1 lg:px-0">
            {SECTIONS.map(([id, l]) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ block: 'start' }); }}
                  className="flex min-h-[40px] items-center rounded border border-filet bg-blanc px-3 text-[14px] hover:border-encre lg:border-transparent lg:bg-transparent">{l}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          <Section id="profil" titre="Profil de l’artisan" pied={<Enregistrer actif={profilModifie} onClick={() => actions.enregistrerProfil(profil)} />}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id="p-nom" label="Nom"><input id="p-nom" className="champ" autoComplete="name" value={profil.nom} onChange={(e) => setProfil({ ...profil, nom: e.target.value })} /></Champ>
              <Champ id="p-act" label="Activité"><input id="p-act" className="champ" value={profil.activite} onChange={(e) => setProfil({ ...profil, activite: e.target.value })} /></Champ>
              <Champ id="p-mail" label="E-mail (exemple)"><input id="p-mail" type="email" className="champ" autoComplete="email" value={profil.email} onChange={(e) => setProfil({ ...profil, email: e.target.value })} /></Champ>
              <Champ id="p-tel" label="Téléphone (exemple)"><input id="p-tel" type="tel" className="champ" autoComplete="tel" value={profil.tel} onChange={(e) => setProfil({ ...profil, tel: e.target.value })} /></Champ>
            </div>
            <div>
              <p className="etiquette">Métiers</p>
              <ul className="flex flex-wrap gap-2">
                {profil.metiers.map((m) => (
                  <li key={m}><span className="inline-flex h-9 items-center gap-1 rounded border border-encre bg-pale pl-3 text-[14px]">{m}
                    <button className="flex h-9 w-8 items-center justify-center text-[18px]" aria-label={`Retirer ${m}`} onClick={() => setProfil({ ...profil, metiers: profil.metiers.filter((x) => x !== m) })}>×</button></span></li>
                ))}
              </ul>
              <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const m = nouveauMetier.trim().toLowerCase(); if (m && !profil.metiers.includes(m)) setProfil({ ...profil, metiers: [...profil.metiers, m] }); setNouveauMetier(''); }}>
                <label htmlFor="p-met" className="sr-only">Ajouter un métier</label>
                <input id="p-met" className="champ max-w-[240px]" placeholder="plomberie" value={nouveauMetier} onChange={(e) => setNouveauMetier(e.target.value)} />
                <button className="btn btn-contour btn-petit min-h-[44px]" disabled={!nouveauMetier.trim()}>Ajouter</button>
              </form>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id="p-siret" label="SIRET" aide="Valeur factice, jamais un vrai numéro."><input id="p-siret" className="champ mono bg-pale" readOnly value={profil.siret} /></Champ>
              <Champ id="p-ass" label="Assurance"><input id="p-ass" className="champ bg-pale" readOnly value={profil.assurance} /></Champ>
            </div>
          </Section>

          <Section id="documents" titre="Documents" pied={<Enregistrer actif={docsModifies && taux !== null && taux > 0} onClick={() => actions.enregistrerDocuments({ ...docs, tauxHoraire: taux! })} />}>
            <div className="grid gap-4 sm:grid-cols-3">
              {(['prefixeChantier', 'prefixeDevis', 'prefixeFacture'] as const).map((k, i) => (
                <Champ key={k} id={`d-${k}`} label={`Préfixe ${['chantier', 'devis', 'facture'][i]}`}>
                  <input id={`d-${k}`} className="champ mono uppercase" maxLength={4} value={docs[k]} onChange={(e) => setDocs({ ...docs, [k]: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} />
                </Champ>
              ))}
            </div>
            <Champ id="d-mention" label="Mention par défaut en bas de devis">
              <textarea id="d-mention" className="champ min-h-[80px] py-2" value={docs.mentionDevis} onChange={(e) => setDocs({ ...docs, mentionDevis: e.target.value })} />
            </Champ>
            <Champ id="d-taux" label="Taux horaire d’exemple (€ HT)">
              <input id="d-taux" className="champ mono max-w-[160px]" inputMode="decimal" value={docs.tauxHoraire} aria-invalid={taux === null || taux <= 0} onChange={(e) => setDocs({ ...docs, tauxHoraire: e.target.value })} />
              {(taux === null || taux <= 0) && <p className="erreur-champ">Saisissez un montant supérieur à 0.</p>}
            </Champ>
            <p className="rounded border border-alerte bg-alerte-fond px-3 py-2 text-[14px] font-semibold texte-alerte">Règles de numérotation à vérifier avant tout usage réel.</p>
          </Section>

          <Section id="alertes" titre="Alertes" pied={<Enregistrer actif={alertesModifiees} onClick={() => actions.enregistrerAlertes(alertes)} />}>
            <p className="text-[14px] text-gris-fonce">Alertes affichées dans l'application uniquement (en haut de Chantiers). Aucune alerte par e-mail.</p>
            <Interrupteur id="a-bloque" label="Devis bloqué" valeur={alertes.devisBloque} onChange={(v) => setAlertes({ ...alertes, devisBloque: v })} />
            <Interrupteur id="a-rep" label="Devis sans réponse depuis 7 jours" valeur={alertes.devisSansReponse} onChange={(v) => setAlertes({ ...alertes, devisSansReponse: v })} />
            <Interrupteur id="a-fact" label="Facture à émettre" valeur={alertes.factureAEmettre} onChange={(v) => setAlertes({ ...alertes, factureAEmettre: v })} />
          </Section>

          <Section id="compte" titre="Compte">
            <form noValidate className="grid gap-4 sm:max-w-[420px]" onSubmit={(e) => {
              e.preventDefault(); setMdpEssai(true);
              if (Object.values(errMdp).every((x) => !x)) { toast('Mot de passe modifié (démonstration : rien n’est enregistré)'); setMdp({ actuel: '', nouveau: '', confirmation: '' }); setMdpEssai(false); }
            }}>
              <p className="text-[14px] text-gris-fonce">Formulaire de démonstration : n'y saisissez pas un vrai mot de passe.</p>
              {([['actuel', 'Mot de passe actuel', 'current-password'], ['nouveau', 'Nouveau mot de passe', 'new-password'], ['confirmation', 'Confirmer le nouveau mot de passe', 'new-password']] as const).map(([k, l, ac]) => (
                <div key={k}>
                  <label htmlFor={`m-${k}`} className="etiquette">{l}</label>
                  <input id={`m-${k}`} type="password" className="champ" autoComplete={ac} value={mdp[k]} onChange={(e) => setMdp({ ...mdp, [k]: e.target.value })} aria-invalid={mdpEssai && !!errMdp[k]} />
                  {mdpEssai && errMdp[k] && <p className="erreur-champ">{errMdp[k]}</p>}
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="btn btn-osb btn-petit">Changer le mot de passe</button>
                <button type="button" className="btn btn-contour btn-petit" onClick={() => nav('/')}>Se déconnecter</button>
              </div>
            </form>
          </Section>

          <Section id="donnees" titre="Données de démonstration">
            <p className="text-[15px]">Les données vivent en mémoire de cet onglet. Réinitialiser remet les exemples de départ (chantiers, clients, devis, factures, réglages).</p>
            <button className="btn btn-contour" onClick={() => setReset(true)}>Réinitialiser la démo</button>
          </Section>

          <Section id="a-propos" titre="À propos">
            <p className="text-[15px]">Aplomb, version <span className="mono">démonstration</span>. Kevin Ortizon est un artisan fictif.</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
              <li><Link className="lien" to="/mentions-legales">Mentions légales</Link></li>
              <li><Link className="lien" to="/cgu">CGU</Link></li>
              <li><Link className="lien" to="/confidentialite">Confidentialité</Link></li>
              <li><a className="lien" href={`mailto:${CONTACT_EMAIL}`}>Contact</a></li>
            </ul>
          </Section>
        </div>
      </div>

      <Dialogue ouvert={reset} onFermer={() => setReset(false)} titre="Réinitialiser la démo ?"
        pied={<>
          <button className="btn btn-contour" onClick={() => setReset(false)}>Annuler</button>
          <button className="btn btn-encre" onClick={() => {
            setReset(false);
            if (actions.reinitialiser()) nav('/app/chantiers');
          }}>Réinitialiser</button>
        </>}>
        <p className="text-[15px]">Toutes vos modifications de démonstration seront effacées. Cette action ne peut pas être annulée.</p>
      </Dialogue>
    </div>
  );
}
