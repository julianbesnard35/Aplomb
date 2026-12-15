import { useId, type ReactNode } from 'react';

/** Infobulle accessible (survol et focus) : explique pourquoi un bouton est désactivé. */
export function Infobulle({ texte, children, className = '' }: { texte?: string; children: ReactNode; className?: string }) {
  const id = useId();
  if (!texte) return <>{children}</>;
  return (
    <span className={`group relative inline-flex ${className}`} aria-describedby={id} tabIndex={-1}>
      {children}
      <span id={id} role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-50 hidden w-max max-w-[260px] -translate-x-1/2 rounded bg-encre px-3 py-2 text-[13px] font-medium leading-snug text-papier group-focus-within:block group-hover:block">
        {texte}
      </span>
    </span>
  );
}

/** Bouton désactivé qui reste focalisable au clavier pour que l'infobulle soit lisible. */
export function BoutonBloque({ raison, children, className }: { raison: string; children: ReactNode; className: string }) {
  return (
    <Infobulle texte={raison}>
      <button type="button" aria-disabled="true" className={className} onClick={(e) => e.preventDefault()}>{children}</button>
    </Infobulle>
  );
}
