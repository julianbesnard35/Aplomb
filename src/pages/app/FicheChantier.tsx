import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TableauLignes, FormLigne } from '../../components/TableauLignes';
import { PastilleStatut } from '../../components/PastilleStatut';
import { Dialogue } from '../../components/Dialogue';
import { BoutonBloque } from '../../components/Infobulle';
import { date, euros, prixManquants, totalConfirme } from '../../lib/format';
import { useMeta } from '../../lib/meta';
import { peutGenererDevis, rubriquesManquantes, useSelecteurs, useStore } from '../../store/store';
import { CompteRendu } from '../../components/CompteRendu';
import { useFil, Vide, T1 } from './coque';

export default function FicheChantier() {
  const { id = '' } = useParams();
  const { etat, actions, demo } = useStore();
  const { chantier, client } = useSelecteurs();
  const nav = useNavigate();
  const c = chantier(id);
  const cl = c ? client(c.clientId) : undefined;
  const [noteOuverte, setNoteOuverte] = useState(false);
  const [note, setNote] = useState('');
  const [ajout, setAjout] = useState(false);
  useFil([{ label: 'Chantiers', to: '/app/chantiers' }, { label: id }]);
  useMeta(`${c ? `${c.titre}, ${cl?.nom ?? ''}` : 'Chantier introuvable'} · Aplomb`, 'Fiche chantier de démonstration.', { noindex: true, chemin: `/app/chantiers/${id}` });

  if (!c) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-8 lg:px-8">
        <Vide texte={`Le chantier ${id} n'existe pas ou a été supprimé.`} action={<Link to="/app/chantiers" className="btn btn-osb">Retour aux chantiers</Link>} />
      </div>
    );
  }

  const manquants = prixManquants(c.lignes);
  const rubriques = rubriquesManquantes(c);
  const total = totalConfirme(c.lignes);
  const pret = peutGenererDevis(c);
  const devis = etat.devis.find((d) => d.chantierId === c.id && d.statut !== 'bloque');
  const facture = etat.factures.find((f) => f.chantierId === c.id);
  const devisPerime = !!devis && JSON.stringify(devis.lignes) !== JSON.stringify(c.lignes);
  const anim = demo; // dans la fenêtre de /demo : la note, puis les lignes, puis les pastilles

  const raison = manquants > 0
    ? `Devis bloqué : confirmez ${manquants > 1 ? `les ${manquants} prix manquants` : 'le prix manquant'} pour continuer.`
    : rubriques.length > 0 ? 'Devis bloqué : ajoutez les rubriques manquantes pour continuer.'
      : c.lignes.length === 0 ? 'Devis bloqué : ajoutez au moins une ligne.' : '';

  const generer = () => {
    const did = actions.genererDevis(c.id);
    if (did) nav(`/app/devis/${did}`);
  };
  const preparerFacture = () => {
    const fid = actions.creerFacture(c.id, devis?.id);
    if (fid) nav(`/app/factures/${fid}`);
  };

  let action;
  if (c.statut === 'brouillon') {
    action = pret
      ? <button className="btn btn-osb" onClick={generer}>Générer le devis</button>
      : <BoutonBloque raison={raison} className="btn btn-osb">Générer le devis</BoutonBloque>;
  } else if (c.statut === 'a_facturer') {
    action = <button className="btn btn-osb" onClick={preparerFacture}>Préparer la facture</button>;
  } else if (c.statut === 'facture' && facture) {
    action = <Link className="btn btn-osb" to={`/app/factures/${facture.id}`}>Voir la facture</Link>;
  } else if (devis) {
    action = <Link className="btn btn-osb" to={`/app/devis/${devis.id}`}>Voir le devis</Link>;
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-8 pt-5 lg:px-8 lg:pt-7">
        <Link to="/app/chantiers" className="lien inline-flex min-h-[44px] items-center gap-1.5 text-[14px] text-gris-fonce"><span aria-hidden="true">←</span> Retour aux chantiers</Link>
        <div className="mb-6 mt-1 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mono text-[13px] text-gris-fonce">{[c.id, cl?.ville, `mis à jour le ${date(c.maj)}`].filter(Boolean).join(' · ')}</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <T1 className="text-[30px] leading-[1.05] sm:text-[40px]">{c.titre}, {cl?.nom ?? 'client à préciser'}</T1>
              <PastilleStatut chantier={c.statut} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-contour btn-petit" onClick={() => { setNote(c.note); setNoteOuverte(true); }}>Modifier la note</button>
            <button className="btn btn-contour btn-petit" onClick={() => setAjout((a) => !a)} aria-expanded={ajout}>Ajouter une ligne</button>
          </div>
        </div>

        {devisPerime && devis && (
          <div className="mb-5 flex flex-col gap-3 rounded border border-encre bg-osb/25 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" role="status">
            <p className="text-[15px]"><strong>Le chantier a changé depuis le devis {devis.id}</strong> (version {devis.version ?? 1}).{['envoye', 'accepte'].includes(devis.statut) && ' Il faudra le renvoyer au client.'}</p>
            {pret
              ? <button className="btn btn-encre btn-petit shrink-0" onClick={() => { const id = actions.mettreAJourDevis(c.id); if (id) nav(`/app/devis/${id}`); }}>Mettre à jour le devis</button>
              : <BoutonBloque className="btn btn-encre btn-petit shrink-0" raison={raison || 'Confirmez les prix manquants d’abord.'}>Mettre à jour le devis</BoutonBloque>}
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            {c.lignes.length ? (
              <TableauLignes
                lignes={c.lignes} anim={anim}
                onModifier={(l) => {
                  const avant = c.lignes.find((x) => x.id === l.id);
                  actions.modifierLigne(c.id, l, avant?.prix === null && l.prix !== null ? 'Prix confirmé' : 'Ligne modifiée');
                }}
                onSupprimer={(lid) => actions.supprimerLigne(c.id, lid)}
              />
            ) : (
              <Vide texte="Aucune ligne pour l'instant. Ajoutez-en une ou modifiez la note." action={<button className="btn btn-osb" onClick={() => setAjout(true)}>Ajouter une ligne</button>} />
            )}

            {ajout && (
              <div className="carte mt-4 p-4">
                <h2 className="mb-3 text-[20px]">Ajouter une ligne</h2>
                <FormLigne
                  initiale={{ rubrique: '', libelle: '', qte: 1, unite: 'u', prix: null }} libelleBouton="Ajouter la ligne"
                  onAnnuler={() => setAjout(false)}
                  onValider={(l) => { if (actions.ajouterLigne(c.id, l)) setAjout(false); }}
                />
              </div>
            )}

            <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-encre px-1 pb-3">
              <span className="text-[15px] font-semibold">{manquants ? 'Total HT partiel (lignes confirmées)' : 'Total HT'}</span>
              <span className="chiffre text-[24px]">{euros(total)}</span>
            </div>
            {manquants > 0 && <p className="mt-2 px-1 text-[13.5px] text-gris-fonce">Cliquez sur « à confirmer » pour saisir un prix, puis Entrée.</p>}
          </div>

          <aside className="space-y-4">
            <section className={`carte p-4 ${anim ? 'entree-ligne' : ''}`} aria-labelledby="t-note">
              <div className="flex items-center justify-between">
                <h2 id="t-note" className="text-[19px]">Note collée</h2>
                <button className="btn btn-discret btn-petit -mr-2 text-[13px]" onClick={() => { setNote(c.note); setNoteOuverte(true); }}>Modifier</button>
              </div>
              <p className="mt-2 border-l-[3px] border-osb pl-3 text-[15px] leading-relaxed">{c.note || <span className="text-gris">Aucune note.</span>}</p>
            </section>

            <section className={`carte p-4 ${anim ? 'entree-ligne' : ''}`} style={anim ? { animationDelay: '300ms' } : undefined} aria-labelledby="t-rub">
              <h2 id="t-rub" className="text-[19px]">Rubriques manquantes</h2>
              {rubriques.length ? (
                <>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {rubriques.map((r, i) => (
                      <li key={r}>
                        <button
                          onClick={() => actions.ajouterLigne(c.id, { rubrique: r, libelle: r, qte: 1, unite: 'forfait', prix: null }, `${r} ajouté`)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded border border-alerte bg-alerte-fond px-2.5 text-[13.5px] font-semibold texte-alerte hover:bg-white ${anim ? 'pulse-une' : ''}`}
                          style={anim ? { animationDelay: `${1100 + i * 80}ms` } : undefined}
                          aria-label={`Ajouter ${r}`}
                        >
                          <span aria-hidden="true">+</span>{r}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[14px] text-gris-fonce">Ajoutez-les pour compléter le devis. Rien ne part sans votre validation.</p>
                </>
              ) : (
                <p className="mt-2 text-[14px] text-gris-fonce">Toutes les rubriques attendues sont présentes.</p>
              )}
            </section>
          </aside>
        </div>
        <CompteRendu c={c} nomClient={cl?.nom ?? 'client à préciser'} />
      </div>

      {/* Barre du bas, collée au-dessus de la navigation */}
      <div className="no-print sticky bottom-0 z-20 border-t border-encre bg-papier">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="min-w-0">
            {c.statut === 'brouillon' && raison ? (
              <p className="flex items-start gap-2 text-[14.5px] font-semibold texte-alerte" role="status">
                <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-alerte" aria-hidden="true" />{raison}
              </p>
            ) : c.statut === 'brouillon' ? (
              <p className="text-[14.5px] font-semibold" role="status">Tout est confirmé : le devis peut être généré.</p>
            ) : null}
            <p className="text-[13px] text-gris-fonce">Rien ne part sans votre validation.</p>
          </div>
          <div className="shrink-0 [&_.btn]:w-full sm:[&_.btn]:w-auto">{action}</div>
        </div>
      </div>

      <Dialogue
        ouvert={noteOuverte} onFermer={() => setNoteOuverte(false)} titre="Modifier la note" cote
        pied={<>
          <button className="btn btn-contour" onClick={() => setNoteOuverte(false)}>Annuler</button>
          <button className="btn btn-osb" onClick={() => { if (actions.modifierNote(c.id, note.trim())) setNoteOuverte(false); }}>Enregistrer la note</button>
        </>}
      >
        <label htmlFor="note-edit" className="etiquette">Votre note</label>
        <textarea id="note-edit" className="champ min-h-[220px] py-2 leading-relaxed" value={note} onChange={(e) => setNote(e.target.value)} />
        <p className="aide">Les lignes du tableau ne sont pas modifiées. Pour en ajouter, utilisez « Ajouter une ligne » ou Capture.</p>
      </Dialogue>
    </div>
  );
}
