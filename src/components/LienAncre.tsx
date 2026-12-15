import type { ReactNode, MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HASH } from '../lib/routeur';

export function allerA(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}

/** Lien vers une section de la page d'accueil, compatible avec les deux modes de routage. */
export function LienAncre({ id, children, className, onClick, ...rest }: { id: string; children: ReactNode; className?: string; onClick?: () => void; 'aria-current'?: 'true' | undefined }) {
  const loc = useLocation();
  const nav = useNavigate();
  const go = (e: MouseEvent) => {
    e.preventDefault();
    onClick?.();
    if (loc.pathname === '/') allerA(id);
    else nav('/', { state: { ancre: id } });
  };
  return <a href={HASH ? '#/' : `/#${id}`} onClick={go} className={className} {...rest}>{children}</a>;
}
