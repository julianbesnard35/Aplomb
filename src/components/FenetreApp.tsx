import { useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore, rubriquesManquantes } from '../store/store';
import { prixManquants } from '../lib/format';
import { ToastProvider } from '../store/toast';
import { RoutesApp } from '../pages/app/RoutesApp';
import { useEnVue } from '../lib/hooks';

const NOMS: Record<string, string> = { chantiers: 'Chantiers', capture: 'Capture', clients: 'Clients', devis: 'Devis', factures: 'Factures', reglages: 'Réglages' };

/** Progression de la démo guidée (0 à 3 étapes faites). */
function SuiviEtapes({ onEtapes }: { onEtapes: (n: number) => void }) {
  const { etat } = useStore();
  const c = etat.chantiers.find((x) => x.id === 'CH-2026-014');
  const d = etat.devis.find((x) => x.chantierId === 'CH-2026-014');
  let n = 0;
  if (c && c.lignes.filter((l) => ['L3', 'L4'].includes(l.id)).every((l) => l.prix !== null)) n = 1;
  if (n === 1 && c && rubriquesManquantes(c).length === 0 && prixManquants(c.lignes) === 0) n = 2;
  if (d && d.statut !== 'bloque') n = 3;
  useEffect(() => { onEtapes(n); }, [n, onEtapes]);
  return null;
}

function Suivi({ onChemin }: { onChemin: (c: string) => void }) {
  const { pathname } = useLocation();
  useEffect(() => { onChemin(pathname); }, [pathname, onChemin]);
  return null;
}

/**
 * Fenêtre de navigateur qui contient le VRAI écran de l'app, dans un arbre React séparé
 * (routeur en mémoire, données isolées : on peut tout essayer, rien ne sort de la fenêtre). Monté quand la fenêtre entre à l'écran,
 * ce qui déclenche l'animation d'entrée de la fiche.
 */
export function FenetreApp({ depart = '/app/chantiers/CH-2026-014', onEtapes = () => {} }: { depart?: string; onEtapes?: (n: number) => void }) {
  const [refVue, vu] = useEnVue<HTMLDivElement>(0.2);
  const hote = useRef<HTMLDivElement>(null);
  const racine = useRef<Root | null>(null);
  const [chemin, setChemin] = useState(depart);

  useEffect(() => {
    if (!vu || !hote.current || racine.current) return;
    racine.current = createRoot(hote.current);
    racine.current.render(
      <MemoryRouter initialEntries={[depart]}>
        <ToastProvider>
          <StoreProvider demo>
            <Suivi onChemin={setChemin} />
            <SuiviEtapes onEtapes={onEtapes} />
            <Routes><Route path="/app/*" element={<RoutesApp />} /><Route path="*" element={<Navigate to="/app/chantiers" replace />} /></Routes>
          </StoreProvider>
        </ToastProvider>
      </MemoryRouter>,
    );
    return () => { const r = racine.current; racine.current = null; setTimeout(() => r?.unmount(), 0); };
  }, [vu, depart]); // eslint-disable-line react-hooks/exhaustive-deps

  const morceaux = chemin.split('/').filter(Boolean).slice(1);
  const adresse = ['Aplomb', NOMS[morceaux[0]] ?? 'Chantiers', morceaux[1]].filter(Boolean).join(' / ') + ' (démonstration)';

  return (
    <div ref={refVue} className="overflow-hidden rounded border border-encre bg-blanc shadow-[0_2px_0_var(--encre)]">
      <div className="flex items-center gap-3 border-b border-encre bg-pale px-3 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="h-3 w-3 rounded-full border border-encre bg-papier" />)}
        </span>
        <span className="mono min-w-0 flex-1 truncate rounded border border-filet bg-blanc px-3 py-1 text-[12.5px] text-gris-fonce" aria-label="Adresse de la démonstration">{adresse}</span>
      </div>
      {/* transform : contient les éléments « fixed » (toasts, fenêtres) dans la fenêtre */}
      <div ref={hote} className="relative h-[680px] lg:h-[760px]" style={{ transform: 'translateZ(0)' }}>
        {!vu && <div className="squelette m-6 h-[60%]" aria-hidden="true" />}
      </div>
    </div>
  );
}
