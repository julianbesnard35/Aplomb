import { useEffect, useRef, useState } from 'react';

export const mouvementReduit = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** true une seule fois, quand l'élément entre à l'écran. */
export function useEnVue<T extends Element>(seuil = 0.25) {
  const ref = useRef<T | null>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || vu) return;
    if (!('IntersectionObserver' in window)) { setVu(true); return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setVu(true); io.disconnect(); }
    }, { threshold: seuil });
    io.observe(el);
    return () => io.disconnect();
  }, [vu, seuil]);
  return [ref, vu] as const;
}

/** Valeur qui glisse vers sa cible en ~300 ms (compteur animé). */
export function useCompteur(cible: number, duree = 300) {
  const [val, setVal] = useState(cible);
  const depart = useRef(cible);
  useEffect(() => {
    if (mouvementReduit()) { setVal(cible); return; }
    const from = depart.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duree);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (cible - from) * e;
      depart.current = v;
      setVal(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cible, duree]);
  return val;
}

export function useEnLigne() {
  const [enLigne, setEnLigne] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setEnLigne(true);
    const off = () => setEnLigne(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return enLigne;
}
