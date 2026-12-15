import { useEffect, useRef } from 'react';
import { mouvementReduit } from './hooks';

/**
 * Pendule physique : le point d'accroche suit le défilement de la page.
 * Quand la page accélère, le plomb part en sens inverse puis se remet d'aplomb (ressort amorti).
 * La boucle dort dès que tout est immobile.
 */
export function usePendule<T extends SVGElement | HTMLElement>(gain = 1) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (mouvementReduit()) return;
    let angle = 0, vit = 0, raf = 0, dernierY = window.scrollY, derniereV = 0, t0 = performance.now();
    const K = 90, C = 4.2;
    const pas = (t: number) => {
      const dt = Math.min(0.033, (t - t0) / 1000); t0 = t;
      const y = window.scrollY, v = (y - dernierY) / Math.max(dt, 0.001);
      const acc = (v - derniereV) / Math.max(dt, 0.001);
      dernierY = y; derniereV = v * 0.85;
      vit += (-K * angle - C * vit - acc * 0.0009 * gain) * dt;
      angle += vit * dt;
      angle = Math.max(-0.9, Math.min(0.9, angle));
      if (ref.current) ref.current.style.setProperty('--angle', `${angle}rad`);
      if (Math.abs(angle) < 0.0005 && Math.abs(vit) < 0.0005 && Math.abs(v) < 1) { raf = 0; angle = 0; vit = 0; ref.current?.style.setProperty('--angle', '0rad'); return; }
      raf = requestAnimationFrame(pas);
    };
    const reveil = () => { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(pas); } };
    window.addEventListener('scroll', reveil, { passive: true });
    return () => { window.removeEventListener('scroll', reveil); cancelAnimationFrame(raf); };
  }, [gain]);
  return ref;
}
