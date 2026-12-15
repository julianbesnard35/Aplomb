/**
 * État central de l'app, en mémoire uniquement : rien ne persiste, rien n'est envoyé.
 * Initialisé depuis src/data/exemple.ts ; « Réinitialiser la démo » le remet à zéro.
 */
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  donneesExemple, type Chantier, type Client, type DonneesExemple, type Devis, type Facture, type Ligne,
  type Profil, type ReglagesAlertes, type ReglagesDocuments,
} from '../data/exemple';
import { euros, prixManquants, totalConfirme } from '../lib/format';
import { useToast } from './toast';

export interface Etat extends DonneesExemple {
  brouillonNote: { chantierId: string; texte: string };
}

const etatInitial = (): Etat => ({ ...donneesExemple(), brouillonNote: { chantierId: '', texte: '' } });
const maintenant = () => new Date().toISOString();
let compteurId = 100;
const nouvelId = (p: string) => `${p}${++compteurId}`;

/** Prochain numéro libre de la forme PREFIXE-2026-0NN. */
function prochainNumero(prefixe: string, existants: string[]) {
  const annee = new Date().getFullYear();
  const max = existants
    .map((id) => Number(id.split('-').pop()))
    .filter((x) => !Number.isNaN(x))
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefixe}-${annee}-${String(max + 1).padStart(3, '0')}`;
}

export const rubriquesManquantes = (c: Chantier) =>
  c.rubriquesAttendues.filter((r) => !c.lignes.some((l) => l.rubrique.toLowerCase() === r.toLowerCase()));
export const peutGenererDevis = (c: Chantier) =>
  c.lignes.length > 0 && prixManquants(c.lignes) === 0 && rubriquesManquantes(c).length === 0;

function useCreerStore(demo: boolean) {
  const [etat, setEtatBrut] = useState<Etat>(etatInitial);
  const ref = useRef(etat);
  ref.current = etat;
  const { toast } = useToast();

  /** Applique un changement (en mémoire). La fenêtre de /demo a son propre état, isolé. */
  const changer = (f: (e: Etat) => Etat, message?: string, annulable = false): boolean => {
    const avant = ref.current;
    const apres = f(avant);
    ref.current = apres;
    setEtatBrut(apres);
    if (message) toast(message, annulable ? { annuler: () => { ref.current = avant; setEtatBrut(avant); toast('Action annulée'); } } : undefined);
    return true;
  };

  const majChantier = (id: string, f: (c: Chantier) => Chantier) => (e: Etat): Etat => ({
    ...e,
    chantiers: e.chantiers.map((c) => (c.id === id ? { ...f(c), maj: maintenant() } : c)),
  });

  /** Ajoute une entrée au compte rendu du chantier. */
  const jx = (c: Chantier, texte: string, type: 'note' | 'choix' | 'devis' = 'choix'): Chantier =>
    ({ ...c, journal: [...(c.journal ?? []), { date: maintenant(), type, texte }] });
  const eur = (n: number | null) => (n === null ? 'à confirmer' : euros(n));
  /** Décrit en français ce qui a changé sur une ligne. */
  const decrire = (a: Ligne, b: Ligne): string[] => {
    const out: string[] = [];
    if (a.prix === null && b.prix !== null) out.push(`Prix confirmé : « ${b.libelle} », ${euros(b.prix)}.`);
    else if (a.prix !== b.prix) out.push(`Prix de « ${b.libelle} » : ${eur(a.prix)} → ${eur(b.prix)}.`);
    if (a.qte !== b.qte || a.unite !== b.unite) out.push(`Quantité de « ${b.libelle} » : ${a.qte} ${a.unite} → ${b.qte} ${b.unite}.`);
    if (a.libelle !== b.libelle) out.push(`Libellé renommé : « ${a.libelle} » → « ${b.libelle} ».`);
    if (a.rubrique !== b.rubrique) out.push(`Rubrique de « ${b.libelle} » : ${a.rubrique} → ${b.rubrique}.`);
    return out;
  };

  const actions = {
    // ---------- Chantiers ----------
    modifierLigne(chantierId: string, ligne: Ligne, message = 'Ligne modifiée') {
      return changer(majChantier(chantierId, (c) => {
        const avant = c.lignes.find((l) => l.id === ligne.id);
        let n: Chantier = { ...c, lignes: c.lignes.map((l) => (l.id === ligne.id ? ligne : l)) };
        for (const t of avant ? decrire(avant, ligne) : []) n = jx(n, t);
        return n;
      }), message);
    },
    ajouterLigne(chantierId: string, l: Omit<Ligne, 'id'>, message = 'Ligne ajoutée') {
      return changer(majChantier(chantierId, (c) => jx({ ...c, lignes: [...c.lignes, { ...l, id: nouvelId('L') }] },
        `Ligne ajoutée : ${l.libelle}, ${l.qte} ${l.unite}${l.prix === null ? ', prix à confirmer' : ` à ${euros(l.prix)}`}.`)), message, true);
    },
    supprimerLigne(chantierId: string, ligneId: string) {
      return changer(majChantier(chantierId, (c) => {
        const l = c.lignes.find((x) => x.id === ligneId);
        return jx({ ...c, lignes: c.lignes.filter((x) => x.id !== ligneId) }, `Ligne retirée : ${l?.libelle ?? ''}.`);
      }), 'Ligne supprimée', true);
    },
    modifierNote(chantierId: string, note: string) {
      return changer(majChantier(chantierId, (c) => (c.note === note ? c : jx({ ...c, note, notes: [...(c.notes ?? [{ date: c.maj, texte: c.note }]), { date: maintenant(), texte: note }] }, 'Note modifiée.', 'note'))), 'Note modifiée', true);
    },
    dupliquerChantier(id: string): string | null {
      const src = ref.current.chantiers.find((c) => c.id === id);
      if (!src) return null;
      const nid = prochainNumero(ref.current.documents.prefixeChantier, ref.current.chantiers.map((c) => c.id));
      const ok = changer((e) => ({
        ...e,
        chantiers: [{ ...src, id: nid, statut: 'brouillon', titre: `${src.titre} (copie)`, maj: maintenant(), archive: false }, ...e.chantiers],
      }), 'Chantier dupliqué', true);
      return ok ? nid : null;
    },
    archiverChantier(id: string) {
      return changer((e) => ({ ...e, chantiers: e.chantiers.map((c) => (c.id === id ? { ...c, archive: true } : c)) }), 'Chantier archivé', true);
    },
    /** Crée (ou met à jour) le devis du chantier au statut Prêt. Renvoie son numéro. */
    genererDevis(chantierId: string): string | null {
      const e0 = ref.current;
      const c = e0.chantiers.find((x) => x.id === chantierId);
      if (!c || !peutGenererDevis(c)) return null;
      const existant = e0.devis.find((d) => d.chantierId === chantierId && d.statut === 'bloque');
      const id = existant?.id ?? prochainNumero(e0.documents.prefixeDevis, e0.devis.map((d) => d.id));
      const devis: Devis = { id, chantierId, statut: 'pret', lignes: c.lignes.map((l) => ({ ...l })), date: maintenant(), version: 1 };
      const ok = changer((e) => ({
        ...e,
        devis: existant ? e.devis.map((d) => (d.id === id ? devis : d)) : [devis, ...e.devis],
        chantiers: e.chantiers.map((x) => (x.id === chantierId ? jx({ ...x, statut: 'devis_pret', maj: maintenant() }, `Devis ${id} généré : ${euros(totalConfirme(c.lignes))} HT.`, 'devis') : x)),
      }), 'Devis généré', true);
      return ok ? id : null;
    },
    /** Modifie le devis en un clic : nouvelles lignes, version +1, chantier aligné, compte rendu tenu. */
    modifierDevis(devisId: string, lignes: Ligne[]): boolean {
      const d = ref.current.devis.find((x) => x.id === devisId);
      if (!d) return false;
      const version = (d.version ?? 1) + 1;
      const etaitEnvoye = d.statut === 'envoye' || d.statut === 'accepte';
      return changer((e) => ({
        ...e,
        devis: e.devis.map((x) => (x.id === devisId ? { ...x, lignes: lignes.map((l) => ({ ...l })), version, statut: etaitEnvoye ? 'pret' : x.statut, date: maintenant() } : x)),
        chantiers: e.chantiers.map((c) => {
          if (c.id !== d.chantierId) return c;
          let n: Chantier = { ...c, lignes: lignes.map((l) => ({ ...l })), maj: maintenant(), statut: etaitEnvoye ? 'devis_pret' : c.statut };
          for (const l of lignes) { const a = d.lignes.find((x) => x.id === l.id); if (a) for (const t of decrire(a, l)) n = jx(n, t); else n = jx(n, `Ligne ajoutée au devis : ${l.libelle}.`); }
          for (const a of d.lignes) if (!lignes.some((l) => l.id === a.id)) n = jx(n, `Ligne retirée du devis : ${a.libelle}.`);
          return jx(n, `Devis ${devisId} mis à jour (version ${version}) : ${euros(totalConfirme(lignes))} HT${etaitEnvoye ? ', à renvoyer au client' : ''}.`, 'devis');
        }),
      }), 'Devis mis à jour', true);
    },
    /** Reporte en un clic les lignes du chantier dans son devis. */
    mettreAJourDevis(chantierId: string): string | null {
      const c = ref.current.chantiers.find((x) => x.id === chantierId);
      const d = ref.current.devis.find((x) => x.chantierId === chantierId && x.statut !== 'bloque');
      if (!c || !d || !peutGenererDevis(c)) return null;
      return actions.modifierDevis(d.id, c.lignes) ? d.id : null;
    },

    // ---------- Capture ----------
    setBrouillonNote(b: Etat['brouillonNote']) {
      ref.current = { ...ref.current, brouillonNote: b };
      setEtatBrut(ref.current); // le brouillon reste modifiable, même en démo
    },
    /** Range une note : crée ou met à jour un chantier. Renvoie l'id du chantier. */
    rangerNote(p: { chantierId: string; note: string; client?: string; titre?: string; lignes: Omit<Ligne, 'id'>[] }): string | null {
      const e0 = ref.current;
      let clientId = '';
      let nouveauClient: Client | null = null;
      if (p.client) {
        const trouve = e0.clients.find((c) => c.nom.toLowerCase() === p.client!.toLowerCase());
        if (trouve) clientId = trouve.id;
        else {
          nouveauClient = { id: nouvelId('CL-'), nom: p.client, ville: 'À préciser', email: '', tel: '' };
          clientId = nouveauClient.id;
        }
      }
      if (p.chantierId) {
        const ok = changer((e) => ({
          ...majChantier(p.chantierId, (c) => {
            const libelles = new Set(c.lignes.map((l) => l.libelle.toLowerCase()));
            const ajout = p.lignes.filter((l) => !libelles.has(l.libelle.toLowerCase())).map((l) => ({ ...l, id: nouvelId('L') }));
            const n: Chantier = { ...c, note: p.note, lignes: [...c.lignes, ...ajout], notes: [...(c.notes ?? [{ date: c.maj, texte: c.note }]), { date: maintenant(), texte: p.note }] };
            return jx(jx(n, 'Nouvelle note ajoutée au chantier.', 'note'), `${ajout.length} ligne${ajout.length > 1 ? 's' : ''} ajoutée${ajout.length > 1 ? 's' : ''} depuis la note.`);
          })(e),
        }), 'Note rangée', true);
        return ok ? p.chantierId : null;
      }
      const id = prochainNumero(e0.documents.prefixeChantier, e0.chantiers.map((c) => c.id));
      const chantier: Chantier = {
        id, titre: p.titre ?? 'Nouveau chantier', clientId, statut: 'brouillon', note: p.note,
        lignes: p.lignes.map((l) => ({ ...l, id: nouvelId('L') })),
        rubriquesAttendues: ['Fournitures', 'Déplacement'], maj: maintenant(),
        notes: [{ date: maintenant(), texte: p.note }],
        journal: [
          { date: maintenant(), type: 'note', texte: 'Note prise sur le chantier.' },
          { date: maintenant(), type: 'choix', texte: `${p.lignes.length} ligne${p.lignes.length > 1 ? 's' : ''} rangée${p.lignes.length > 1 ? 's' : ''} depuis la note ; prix à confirmer.` },
        ],
      };
      const ok = changer((e) => ({
        ...e,
        clients: nouveauClient ? [...e.clients, nouveauClient] : e.clients,
        chantiers: [chantier, ...e.chantiers],
        devis: [{ id: prochainNumero(e.documents.prefixeDevis, e.devis.map((d) => d.id)), chantierId: id, statut: 'bloque', lignes: [], date: maintenant() }, ...e.devis],
      }), 'Note rangée', true);
      return ok ? id : null;
    },

    // ---------- Clients ----------
    enregistrerClient(c: Omit<Client, 'id'> & { id?: string }): string | null {
      if (c.id) {
        const ok = changer((e) => ({ ...e, clients: e.clients.map((x) => (x.id === c.id ? { ...x, ...c } as Client : x)) }), 'Client modifié', true);
        return ok ? c.id : null;
      }
      const id = nouvelId('CL-');
      const ok = changer((e) => ({ ...e, clients: [...e.clients, { ...c, id }] }), 'Client ajouté', true);
      return ok ? id : null;
    },
    supprimerClient(id: string) {
      return changer((e) => ({ ...e, clients: e.clients.filter((c) => c.id !== id) }), 'Client supprimé', true);
    },

    // ---------- Devis ----------
    statutDevis(id: string, statut: Devis['statut']) {
      const d = ref.current.devis.find((x) => x.id === id);
      if (!d) return false;
      const statutChantier = statut === 'envoye' ? 'devis_envoye' : statut === 'accepte' ? 'a_facturer' : undefined;
      const msg = statut === 'envoye' ? 'Marqué comme envoyé' : 'Marqué comme accepté';
      return changer((e) => ({
        ...e,
        devis: e.devis.map((x) => (x.id === id ? { ...x, statut } : x)),
        chantiers: e.chantiers.map((c) => (c.id === d.chantierId ? jx({ ...c, statut: statutChantier ?? c.statut, maj: maintenant() }, `Devis ${id} ${statut === 'envoye' ? 'marqué comme envoyé' : 'accepté par le client'}.`, 'devis') : c)),
      }), msg, true);
    },
    dupliquerDevis(id: string): string | null {
      const d = ref.current.devis.find((x) => x.id === id);
      if (!d) return null;
      const nid = prochainNumero(ref.current.documents.prefixeDevis, ref.current.devis.map((x) => x.id));
      const ok = changer((e) => ({ ...e, devis: [{ ...d, id: nid, statut: 'pret', date: maintenant() }, ...e.devis] }), 'Devis dupliqué', true);
      return ok ? nid : null;
    },

    // ---------- Factures ----------
    /** Crée la facture À émettre d'un chantier (ou renvoie celle qui existe). */
    creerFacture(chantierId: string, devisId?: string): string | null {
      const e0 = ref.current;
      const existante = e0.factures.find((f) => f.chantierId === chantierId);
      if (existante) return existante.id;
      const c = e0.chantiers.find((x) => x.id === chantierId);
      if (!c) return null;
      const src = devisId ? e0.devis.find((d) => d.id === devisId)?.lignes ?? c.lignes : c.lignes;
      const id = prochainNumero(e0.documents.prefixeFacture, e0.factures.map((f) => f.id));
      const f: Facture = { id, chantierId, devisId, statut: 'a_emettre', lignes: src.map((l) => ({ ...l })), date: maintenant() };
      const ok = changer((e) => ({
        ...e,
        factures: [f, ...e.factures],
        chantiers: e.chantiers.map((x) => (x.id === chantierId ? { ...x, statut: 'a_facturer', maj: maintenant() } : x)),
      }), 'Facture créée', true);
      return ok ? id : null;
    },
    statutFacture(id: string, statut: Facture['statut']) {
      const f = ref.current.factures.find((x) => x.id === id);
      if (!f) return false;
      return changer((e) => ({
        ...e,
        factures: e.factures.map((x) => (x.id === id ? { ...x, statut } : x)),
        chantiers: e.chantiers.map((c) => (c.id === f.chantierId ? { ...c, statut: 'facture', maj: maintenant() } : c)),
      }), statut === 'emise' ? 'Marquée comme émise' : 'Marquée comme payée', true);
    },
    dupliquerFacture(id: string): string | null {
      const f = ref.current.factures.find((x) => x.id === id);
      if (!f) return null;
      const nid = prochainNumero(ref.current.documents.prefixeFacture, ref.current.factures.map((x) => x.id));
      const ok = changer((e) => ({ ...e, factures: [{ ...f, id: nid, statut: 'a_emettre', date: maintenant() }, ...e.factures] }), 'Facture dupliquée', true);
      return ok ? nid : null;
    },

    // ---------- Réglages ----------
    enregistrerProfil(p: Profil) { return changer((e) => ({ ...e, profil: p }), 'Réglages enregistrés'); },
    enregistrerDocuments(d: ReglagesDocuments) { return changer((e) => ({ ...e, documents: d }), 'Réglages enregistrés'); },
    enregistrerAlertes(a: ReglagesAlertes) { return changer((e) => ({ ...e, alertes: a }), 'Réglages enregistrés'); },
    reinitialiser() { return changer(() => etatInitial(), 'Démo réinitialisée'); },
  };

  return { etat, actions, demo };
}

type Store = ReturnType<typeof useCreerStore>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const store = useCreerStore(demo);
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore hors StoreProvider');
  return s;
}

/** Sélecteurs pratiques. */
export function useSelecteurs() {
  const { etat } = useStore();
  return useMemo(() => {
    const client = (id: string) => etat.clients.find((c) => c.id === id);
    const chantier = (id: string) => etat.chantiers.find((c) => c.id === id);
    return { client, chantier, nomClient: (id: string) => client(id)?.nom ?? 'Client à préciser' };
  }, [etat]);
}
