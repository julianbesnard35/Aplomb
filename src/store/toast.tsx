import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

interface Toast { id: number; texte: string; annuler?: () => void; ton?: 'info' | 'alerte' }
interface ToastApi { toast: (texte: string, opts?: { annuler?: () => void; ton?: 'info' | 'alerte' }) => void }

const Ctx = createContext<ToastApi>({ toast: () => {} });
export const useToast = () => useContext(Ctx);

/** Toasts : confirmation au nom du bouton, « Annuler » pendant 6 s quand c'est réversible. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [liste, setListe] = useState<Toast[]>([]);
  const n = useRef(0);
  const retirer = (id: number) => setListe((l) => l.filter((t) => t.id !== id));
  const toast = useCallback<ToastApi['toast']>((texte, opts = {}) => {
    const id = ++n.current;
    setListe((l) => [...l.slice(-2), { id, texte, ...opts }]);
    setTimeout(() => retirer(id), opts.annuler ? 6000 : 3500);
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-0 bottom-[88px] z-[80] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:pr-6" aria-live="polite" role="status">
        {liste.map((t) => (
          <div key={t.id} className={`toast-in pointer-events-auto flex min-h-[48px] w-full max-w-[420px] items-center gap-3 rounded border px-4 py-2 text-[15px] ${t.ton === 'alerte' ? 'border-alerte bg-alerte-fond text-encre' : 'border-encre bg-encre text-papier'}`}>
            <span className="flex-1">{t.texte}</span>
            {t.annuler && (
              <button
                className="sur-encre min-h-[40px] rounded px-2 font-semibold text-osb underline underline-offset-4"
                onClick={() => { t.annuler?.(); retirer(t.id); }}
              >
                Annuler
              </button>
            )}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
