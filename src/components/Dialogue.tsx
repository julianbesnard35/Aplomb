import { useEffect, useRef, type ReactNode } from 'react';

/** Fenêtre modale : centrée sur ordinateur, feuille qui monte du bas sur mobile. Focus piégé, Échap ferme. */
export function Dialogue({ ouvert, onFermer, titre, children, pied, cote = false }: {
  ouvert: boolean; onFermer: () => void; titre: string; children: ReactNode; pied?: ReactNode; cote?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const avant = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    const focusables = () => Array.from(el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])'));
    (focusables()[1] ?? focusables()[0])?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onFermer(); }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const [a, z] = [f[0], f[f.length - 1]];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    el.addEventListener('keydown', onKey);
    return () => { el.removeEventListener('keydown', onKey); avant?.focus?.(); };
  }, [ouvert, onFermer]);
  if (!ouvert) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center lg:items-center" role="presentation">
      <div className="absolute inset-0 bg-encre/40" onClick={onFermer} aria-hidden="true" />
      <div
        ref={ref} role="dialog" aria-modal="true" aria-label={titre}
        className={`relative flex max-h-[92%] w-full flex-col border border-encre bg-papier ${cote
          ? 'dialogue dialogue-cote rounded-t lg:fixed lg:inset-y-0 lg:right-0 lg:max-h-none lg:w-[440px] lg:rounded-none'
          : 'dialogue dialogue-centre rounded-t lg:max-w-[520px] lg:rounded'}`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-filet px-5 py-3">
          <h2 className="text-[22px]">{titre}</h2>
          <button className="btn btn-discret -mr-2 px-2 text-[22px] no-underline" onClick={onFermer} aria-label="Fermer">×</button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {pied && <div className="flex flex-wrap justify-end gap-2 border-t border-filet px-5 py-3">{pied}</div>}
      </div>
    </div>
  );
}
