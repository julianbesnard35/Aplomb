import { useEffect, useState, type ReactNode } from 'react';
import { mouvementReduit } from '../lib/hooks';

/**
 * Ouverture : le site arrive roulé dans un tube de plans, le rouleau descend et déplie la page,
 * puis on a accès au site. Une fois par session ; clic ou touche pour passer ; aucun effet en mouvement réduit.
 */
const CLE = 'aplomb-intro-vue';
const DUREE = 2300;

export function IntroTube({ children }: { children: ReactNode }) {
  const [actif, setActif] = useState(() => {
    if (typeof window === 'undefined' || mouvementReduit()) return false;
    try { return !sessionStorage.getItem(CLE); } catch { return true; }
  });

  useEffect(() => {
    if (!actif) return;
    try { sessionStorage.setItem(CLE, '1'); } catch { /* stockage indisponible : on rejouera */ }
    const fin = () => setActif(false);
    const t = setTimeout(fin, DUREE);
    const passer = () => fin();
    window.addEventListener('keydown', passer);
    window.addEventListener('pointerdown', passer);
    document.documentElement.classList.add('intro-en-cours');
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', passer);
      window.removeEventListener('pointerdown', passer);
      document.documentElement.classList.remove('intro-en-cours');
    };
  }, [actif]);

  return (
    <>
      <div className={actif ? 'intro-feuille' : undefined}>{children}</div>
      {actif && (
        <div className="intro-scene" aria-hidden="true">
          <div className="intro-rouleau">
            <span className="intro-embout intro-embout-g" />
            <span className="intro-embout intro-embout-d" />
          </div>
        </div>
      )}
    </>
  );
}
