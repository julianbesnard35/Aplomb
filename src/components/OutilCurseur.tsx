import { useEffect, useRef, useState } from 'react';
import { mouvementReduit } from '../lib/hooks';

/**
 * Le pointeur devient un outil (souris uniquement) :
 * crayon de charpentier sur le plan, mètre sur les chiffres, niveau à bulle sur les boutons.
 * La bulle du niveau glisse avec la vitesse de la souris et revient au centre à l'arrêt.
 */
type Outil = 'crayon' | 'metre' | 'niveau' | null;

function outilDe(el: Element | null): Outil {
  if (!el) return null;
  const o = el.closest('[data-outil]')?.getAttribute('data-outil');
  if (o === 'crayon' || o === 'metre') return o;
  return null;
}

export function OutilCurseur() {
  const [actif] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches);
  const racine = useRef<HTMLDivElement>(null);
  const [outil, setOutil] = useState<Outil>(null);

  useEffect(() => {
    if (!actif) return;
    document.documentElement.classList.add('outils-actifs');
    const r = racine.current!;
    let x = 0, y = 0, vx = 0, bulle = 0, bulleV = 0, raf = 0, dernier = performance.now(), dernierX = 0;
    const reduit = mouvementReduit();
    const pas = (t: number) => {
      const dt = Math.min(0.033, (t - dernier) / 1000); dernier = t;
      const cible = reduit ? 0 : Math.max(-9, Math.min(9, vx * 0.012));
      bulleV += ((cible - bulle) * 170 - bulleV * 18) * dt; // ressort maison 170 / 18
      bulle += bulleV * dt;
      vx *= 0.82;
      r.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      r.style.setProperty('--bulle', `${bulle.toFixed(2)}px`);
      if (Math.abs(bulle) < 0.05 && Math.abs(bulleV) < 0.05 && Math.abs(vx) < 1) { raf = 0; return; }
      raf = requestAnimationFrame(pas);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      vx = (e.clientX - dernierX) / Math.max(1, now - dernier) * 16;
      dernierX = e.clientX; x = e.clientX; y = e.clientY;
      setOutil(outilDe(e.target as Element));
      if (!raf) { dernier = now; raf = requestAnimationFrame(pas); }
    };
    const sortie = () => setOutil(null);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', sortie, { passive: true });
    document.addEventListener('pointerleave', sortie);
    return () => {
      document.documentElement.classList.remove('outils-actifs');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', sortie);
      document.removeEventListener('pointerleave', sortie);
      cancelAnimationFrame(raf);
    };
  }, [actif]);

  if (!actif) return null;
  return (
    <div ref={racine} className="pointer-events-none fixed left-0 top-0 z-[150]" aria-hidden="true">
      <div className={`outil ${outil ? 'outil-visible' : ''}`}>
        {outil === 'crayon' && (
          <svg width="34" height="34" viewBox="0 0 34 34" style={{ transform: 'translate(-6.4px,-27.6px)' }}>
            <g transform="rotate(45 17 17)">
              <rect x="13" y="2" width="8" height="22" fill="var(--osb)" stroke="var(--encre)" strokeWidth="1.5" />
              <path d="M13 24 L17 32 L21 24 Z" fill="#f3e3c7" stroke="var(--encre)" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M15.6 29.2 L17 32 L18.4 29.2 Z" fill="var(--encre)" />
              <path d="M13 8 H21" stroke="var(--encre)" strokeWidth="1" />
            </g>
          </svg>
        )}
        {outil === 'metre' && (
          <svg width="46" height="30" viewBox="0 0 46 30" style={{ transform: 'translate(-4px,-4px)' }}>
            <path d="M4 4 L4 12" stroke="var(--alerte)" strokeWidth="2" />
            <rect x="4" y="7" width="26" height="8" fill="#fff8d6" stroke="var(--encre)" strokeWidth="1.2" />
            {[8, 12, 16, 20, 24].map((t) => <path key={t} d={`M${t} 7 v${t % 8 === 0 ? 4 : 2.5}`} stroke="var(--encre)" strokeWidth="1" />)}
            <rect x="28" y="3" width="16" height="16" rx="3" fill="var(--osb)" stroke="var(--encre)" strokeWidth="1.5" />
            <circle cx="36" cy="11" r="3" fill="var(--papier)" stroke="var(--encre)" strokeWidth="1" />
          </svg>
        )}
        {outil === 'niveau' && (
          <svg width="52" height="18" viewBox="0 0 52 18" style={{ transform: 'translate(-26px,14px)' }}>
            <rect x="1" y="3" width="50" height="12" rx="2" fill="var(--osb)" stroke="var(--encre)" strokeWidth="1.5" />
            <rect x="16" y="5.5" width="20" height="7" rx="3.5" fill="#d8f0c8" stroke="var(--encre)" strokeWidth="1" />
            <path d="M23 5.5 v7 M29 5.5 v7" stroke="var(--encre)" strokeWidth=".8" />
            <ellipse cx="26" cy="9" rx="2.6" ry="2.2" fill="#fff" stroke="var(--encre)" strokeWidth=".8" style={{ transform: 'translateX(var(--bulle, 0px))' }} />
          </svg>
        )}
      </div>
    </div>
  );
}
