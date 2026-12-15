import { useEffect, useState } from 'react';

/** « Retour en haut » discret, visible après deux écrans de défilement. */
export function BoutonHaut() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const f = () => setV(window.scrollY > window.innerHeight * 2);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <button
      onClick={() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); document.getElementById('contenu')?.focus({ preventScroll: true }); }}
      className={`btn btn-contour fixed bottom-5 right-5 z-40 hidden lg:inline-flex h-11 w-11 bg-papier px-0 transition-opacity duration-200 ${v ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      aria-label="Retour en haut" tabIndex={v ? 0 : -1}
    >
      <span aria-hidden="true" className="mono text-[18px]">↑</span>
    </button>
  );
}
