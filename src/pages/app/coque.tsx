import { Component, createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useEnLigne } from '../../lib/hooks';
import { useStore } from '../../store/store';

/* ---------- Icônes au trait (1,5 px) ---------- */
const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true"><path d={d} /></svg>
);
export const ICONES = {
  chantiers: <I d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6" />,
  capture: <I d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h5" />,
  clients: <I d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M19 15c2 .8 3 2.8 3 6" />,
  devis: <I d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3" />,
  factures: <I d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  reglages: <I d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6" />,
};

export const MENU = [
  { to: '/app/chantiers', label: 'Chantiers', icone: ICONES.chantiers },
  { to: '/app/capture', label: 'Capture', icone: ICONES.capture },
  { to: '/app/clients', label: 'Clients', icone: ICONES.clients },
  { to: '/app/devis', label: 'Devis', icone: ICONES.devis },
  { to: '/app/factures', label: 'Factures', icone: ICONES.factures },
  { to: '/app/reglages', label: 'Réglages', icone: ICONES.reglages },
];
const MENU_MOBILE = ['/app/chantiers', '/app/capture', '/app/devis', '/app/factures'];

/* ---------- Fil d'Ariane partagé ---------- */
export interface Miette { label: string; to?: string }
const FilCtx = createContext<{ fil: Miette[]; setFil: (f: Miette[]) => void }>({ fil: [], setFil: () => {} });
export function useFil(fil: Miette[]) {
  const { setFil } = useContext(FilCtx);
  const cle = JSON.stringify(fil);
  useEffect(() => { setFil(fil); }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------- Chargement initial (squelettes) ---------- */
let dejaCharge = false;
export function useChargement() {
  const [charge, setCharge] = useState(dejaCharge);
  useEffect(() => {
    if (dejaCharge) return;
    const t = setTimeout(() => { dejaCharge = true; setCharge(true); }, 450);
    return () => clearTimeout(t);
  }, []);
  return !charge;
}
export function Squelettes({ lignes = 4 }: { lignes?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: lignes }, (_, i) => <div key={i} className="squelette h-14" style={{ animationDelay: `${i * 80}ms` }} />)}
    </div>
  );
}

/* ---------- Vide / erreur ---------- */
export function Vide({ texte, action }: { texte: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded border border-dashed border-filet bg-blanc px-6 py-10 sm:items-center sm:text-center">
      <svg viewBox="0 0 64 40" className="h-10 w-16" fill="none" stroke="var(--filet)" strokeWidth="1.5" aria-hidden="true"><path d="M2 38H62M8 38V8h48v30M8 8l48 30" strokeDasharray="4 3" /></svg>
      <p className="max-w-[44ch] text-[16px] text-gris-fonce">{texte}</p>
      {action}
    </div>
  );
}

export class LimiteErreur extends Component<{ children: ReactNode }, { erreur: Error | null }> {
  state = { erreur: null as Error | null };
  static getDerivedStateFromError(erreur: Error) { return { erreur }; }
  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div className="mx-auto max-w-[560px] px-5 py-16">
        <div className="rounded border border-alerte bg-alerte-fond p-6">
          <h1 className="text-[26px]">Cet écran n'a pas pu s'afficher.</h1>
          <p className="mt-2 text-[15px]">Une erreur s'est produite pendant l'affichage. Vos données d'exemple sont intactes. Réessayez ; si le problème revient, réinitialisez la démo dans Réglages.</p>
          <p className="mono mt-3 text-[12px] text-gris-fonce">{this.state.erreur.message}</p>
          <button className="btn btn-encre mt-5" onClick={() => this.setState({ erreur: null })}>Réessayer</button>
        </div>
      </div>
    );
  }
}

/* ---------- En-tête d'écran ---------- */
export function EnTete({ titre, sousTitre, actions, pastille }: { titre: string; sousTitre?: ReactNode; actions?: ReactNode; pastille?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <T1 className="text-[32px] sm:text-[40px]">{titre}</T1>
          {pastille}
        </div>
        {sousTitre && <div className="mt-1.5 text-[15px] text-gris-fonce">{sousTitre}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- Coque ---------- */
function PanneauAvatar({ ouvert, onFermer }: { ouvert: boolean; onFermer: () => void }) {
  const nav = useNavigate();
  const { etat } = useStore();
  useEffect(() => {
    if (!ouvert) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFermer();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [ouvert, onFermer]);
  if (!ouvert) return null;
  const l = 'flex min-h-[52px] items-center gap-3 border-b border-filet px-1 text-[17px] font-medium';
  return (
    <div className="fixed inset-0 z-[65] lg:hidden">
      <div className="absolute inset-0 bg-encre/40" onClick={onFermer} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="Compte" className="dialogue dialogue-cote absolute inset-y-0 right-0 flex w-[84%] max-w-[340px] flex-col bg-papier px-5 py-4" style={{ animationName: 'panneau-in' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold">{etat.profil.nom}</p>
            <p className="text-[13px] text-gris-fonce">Artisan fictif (exemple)</p>
          </div>
          <button className="btn btn-discret px-2 text-[24px] no-underline" onClick={onFermer} aria-label="Fermer" autoFocus>×</button>
        </div>
        <nav className="mt-6 border-t border-filet" aria-label="Compte">
          <Link to="/app/clients" className={l} onClick={onFermer}>{ICONES.clients}Clients</Link>
          <Link to="/app/reglages" className={l} onClick={onFermer}>{ICONES.reglages}Réglages</Link>
          <button className={`${l} w-full text-left`} onClick={() => { onFermer(); nav('/'); }}>Se déconnecter</button>
        </nav>
      </div>
    </div>
  );
}

export function Coque({ children, fab }: { children: ReactNode; fab?: boolean }) {
  const [fil, setFil] = useState<Miette[]>([]);
  const [avatar, setAvatar] = useState(false);
  const enLigne = useEnLigne();
  const { etat, demo } = useStore();
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => { setAvatar(false); }, [loc.pathname]);

  return (
    <FilCtx.Provider value={{ fil, setFil }}>
      <div className={`app-coque flex overflow-hidden bg-papier ${demo ? 'h-full' : 'h-[100dvh]'}`}>
        {/* Menu latéral (ordinateur) */}
        <aside className="sur-encre no-print hidden w-[240px] shrink-0 flex-col bg-encre text-papier lg:flex">
          <Link to="/app/chantiers" className="flex h-[68px] items-center px-6" aria-label="Aplomb, chantiers"><Logo blanc /></Link>
          <nav className="mt-2 flex-1 px-3" aria-label="Menu de l'application">
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to} className={({ isActive }) => `mb-1 flex h-11 items-center gap-3 rounded px-3 text-[15px] font-medium ${isActive ? 'bg-osb text-encre' : 'text-papier/85 hover:bg-white/5 hover:text-papier'}`}>
                {m.icone}{m.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-white/10 px-6 py-4">
            <p className="text-[14px] font-semibold">{etat.profil.nom}</p>
            <p className="text-[12.5px] text-papier/70">Artisan fictif (exemple)</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Barre du haut */}
          <header className="no-print flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-filet bg-papier px-4 lg:h-[68px] lg:px-8">
            <Link to="/app/chantiers" className="lg:hidden" aria-label="Aplomb, chantiers"><Logo /></Link>
            <nav aria-label="Fil d'Ariane" className="hidden min-w-0 lg:block">
              <ol className="flex items-center gap-2 text-[14px] text-gris-fonce">
                {fil.map((m, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-2">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {m.to && i < fil.length - 1 ? <Link className="lien" to={m.to}>{m.label}</Link> : <span className="truncate font-semibold text-encre" aria-current="page">{m.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded border border-filet px-2 py-1 text-[12.5px] text-gris-fonce sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-osb" aria-hidden="true" />Données d'exemple
              </span>
              <span className="mono hidden text-[12.5px] text-gris-fonce xl:inline">Synchronisé il y a 3 h (exemple)</span>
              <button className="flex h-11 w-11 items-center justify-center rounded-full border border-encre bg-osb font-titre text-[18px] lg:hidden" onClick={() => setAvatar(true)} aria-label="Ouvrir le menu du compte" aria-expanded={avatar}>K</button>
            </div>
          </header>
          {!enLigne && (
            <div className="no-print flex items-center gap-3 bg-alerte px-4 py-2 text-[14px] font-semibold text-white" role="alert">
              <span className="rubalise h-2 w-8 shrink-0" aria-hidden="true" />Hors connexion
            </div>
          )}
          <p className="no-print border-b border-filet bg-pale px-4 py-1.5 text-center text-[12.5px] text-gris-fonce sm:hidden">Données d'exemple</p>

          <div className="relative min-h-0 flex-1">
            <main id="contenu" tabIndex={-1} className="h-full overflow-y-auto outline-none">
              <LimiteErreur key={loc.pathname}>{children}</LimiteErreur>
            </main>
            {fab && (
              <button
                onClick={() => nav('/app/capture')}
                className="btn btn-osb no-print absolute bottom-4 right-4 z-30 h-14 rounded-full px-5 shadow-[0_2px_0_var(--encre)] lg:hidden"
              >
                <span className="text-[22px] leading-none" aria-hidden="true">+</span>Nouvelle note
              </button>
            )}
          </div>

          {/* Barre du bas (mobile) */}
          <nav className="no-print grid shrink-0 grid-cols-4 border-t border-encre bg-papier pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navigation de l'application">
            {MENU.filter((m) => MENU_MOBILE.includes(m.to)).map((m) => (
              <NavLink key={m.to} to={m.to} className={({ isActive }) => `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[12px] font-semibold ${isActive ? 'bg-osb text-encre' : 'text-gris-fonce'}`}>
                {m.icone}{m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
      <PanneauAvatar ouvert={avatar} onFermer={() => setAvatar(false)} />
    </FilCtx.Provider>
  );
}

/** Titre principal d'écran : h1 dans l'app, h2 dans la fenêtre de /demo (un seul h1 par page). */
export function T1({ className, children }: { className?: string; children: ReactNode }) {
  const { demo } = useStore();
  return demo ? <h2 className={className}>{children}</h2> : <h1 className={className}>{children}</h1>;
}
