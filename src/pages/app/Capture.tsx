import { useEffect, useId } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { extraire } from '../../lib/extraction';
import { useMeta } from '../../lib/meta';
import { useSelecteurs, useStore } from '../../store/store';
import { useToast } from '../../store/toast';
import { NOTE_EXEMPLE } from '../../data/exemple';
import { BoutonBloque } from '../../components/Infobulle';
import { useFil, T1 } from './coque';
import { dicteeDisponible, useDictee } from '../../lib/dictee';

export default function Capture() {
  const { etat, actions } = useStore();
  const { nomClient, client } = useSelecteurs();
  const { toast } = useToast();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const ids = { sel: useId(), note: useId() };
  const { chantierId, texte } = etat.brouillonNote;
  const set = (p: Partial<typeof etat.brouillonNote>) => actions.setBrouillonNote({ ...etat.brouillonNote, ...p });
  useFil([{ label: 'Capture' }]);
  useMeta('Nouvelle note · Aplomb', 'Coller une note de chantier.', { noindex: true, chemin: '/app/capture' });

  // « Nouvelle note pour ce client » : pré-remplit le début de la note.
  const pourClient = params.get('client');
  useEffect(() => {
    const c = pourClient ? client(pourClient) : undefined;
    if (c && !texte) set({ chantierId: '', texte: `${c.nom}, ` });
  }, [pourClient]); // eslint-disable-line react-hooks/exhaustive-deps

  const chantiers = etat.chantiers.filter((c) => !c.archive);
  const dictee = useDictee((phrase) => {
    if (!phrase) return;
    const avant = etat.brouillonNote.texte;
    const propre = phrase.charAt(0).toUpperCase() + phrase.slice(1);
    set({ texte: avant ? `${avant.replace(/\s*$/, '')}${/[.!?]$/.test(avant.trim()) ? ' ' : '. '}${propre}` : propre });
  });
  const vide = !texte.trim();

  const ranger = () => {
    const r = extraire(texte);
    const cible = chantierId || '';
    if (!cible && r.lignes.length === 0) {
      toast('Aucune mesure reconnue dans la note : voici la fiche d’exemple.', { ton: 'alerte' });
      nav('/app/chantiers/CH-2026-014');
      return;
    }
    const id = actions.rangerNote({ chantierId: cible, note: texte.trim(), client: r.client, titre: r.titre, lignes: r.lignes });
    if (id) { set({ texte: '', chantierId: '' }); nav(`/app/chantiers/${id}`); }
  };
  const coller = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t) { toast('Le presse-papiers est vide.', { ton: 'alerte' }); return; }
      set({ texte: texte ? `${texte}\n${t}` : t });
      toast('Note collée');
    } catch {
      toast('Le navigateur refuse l’accès au presse-papiers : collez avec Ctrl+V ou un appui long.', { ton: 'alerte' });
    }
  };

  return (
    <div className="mx-auto max-w-[640px] px-4 pb-10 pt-5 lg:pt-10">
      <T1 className="text-[34px] sm:text-[40px]">Nouvelle note</T1>
      <p className="mt-1 text-[15px] text-gris-fonce">Mesures, travaux, remarques : tout au même endroit. Dictez-la ou tapez-la.</p>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor={ids.sel} className="etiquette">Chantier</label>
          <select id={ids.sel} className="champ" value={chantierId} onChange={(e) => set({ chantierId: e.target.value })}>
            <option value="">Nouveau chantier</option>
            {chantiers.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.titre}, {nomClient(c.clientId)}</option>)}
          </select>
        </div>
        <div>
          <div className="flex items-end justify-between gap-3">
            <label htmlFor={ids.note} className="etiquette">Votre note</label>
            <span className="mono mb-1.5 text-[12px] text-gris-fonce" aria-live="polite">{texte.length} caractère{texte.length > 1 ? 's' : ''}</span>
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            {dicteeDisponible ? (
              <button
                type="button"
                onClick={dictee.ecoute ? dictee.arreter : dictee.demarrer}
                aria-pressed={dictee.ecoute}
                className={`relative inline-flex min-h-[52px] items-center gap-3 rounded-full border-[1.5px] border-encre px-5 text-[16px] font-semibold transition-colors ${dictee.ecoute ? 'bg-alerte text-white' : 'bg-osb text-encre'}`}
              >
                <span className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
                  {dictee.ecoute && <span className="absolute inset-0 animate-ping rounded-full bg-white/50" />}
                  <svg viewBox="0 0 24 24" className="relative h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                </span>
                {dictee.ecoute ? 'Arrêter l’enregistrement' : 'Dicter la note'}
              </button>
            ) : (
              <BoutonBloque className="btn btn-contour" raison="Ce navigateur ne propose pas la dictée. Utilisez Chrome, Edge ou Safari.">Dicter la note</BoutonBloque>
            )}
            {dictee.ecoute && <span className="text-[14px] font-semibold texte-alerte" role="status">Enregistrement… parlez normalement.</span>}
          </div>
          {dictee.provisoire && <p className="mb-2 rounded border border-dashed border-filet bg-blanc px-3 py-2 text-[15px] italic text-gris-fonce" aria-live="polite">{dictee.provisoire}…</p>}
          {dictee.erreur && <p className="erreur-champ mb-2" role="alert">{dictee.erreur}</p>}
          <textarea
            id={ids.note} className="champ min-h-[220px] py-3 text-[16px] leading-relaxed" value={texte}
            onChange={(e) => set({ texte: e.target.value })} placeholder={`Exemple : ${NOTE_EXEMPLE}`} aria-describedby={`${ids.note}-aide`}
          />
          <p id={`${ids.note}-aide`} className="aide">Aplomb repère les mesures (« Carrelage sol 12 m² ») et range les lignes. Les prix restent à confirmer par vous.</p>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button className="btn btn-contour flex-1 sm:flex-none" onClick={coller}>Coller</button>
            <button className="btn btn-contour flex-1 sm:flex-none" onClick={() => set({ texte: '' })} disabled={vide} title={vide ? 'La note est déjà vide' : undefined}>Effacer</button>
          </div>
          <button className="btn btn-osb" onClick={ranger} disabled={vide} title={vide ? 'Écrivez ou collez une note d’abord' : undefined}>Ranger la note</button>
        </div>
      </div>
    </div>
  );
}
