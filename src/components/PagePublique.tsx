import type { ReactNode } from 'react';
import { Rubalise } from './Rubalise';
import { NavPublique } from './NavPublique';
import { PiedDePage } from './PiedDePage';

export function LienEvitement() {
  return (
    <a
      href="#contenu"
      onClick={(e) => { e.preventDefault(); const m = document.getElementById('contenu'); m?.focus(); m?.scrollIntoView(); }}
      className="sr-only z-[100] rounded bg-encre px-4 py-3 font-semibold text-papier focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      Aller au contenu
    </a>
  );
}

export function PagePublique({ children, rubalise = false }: { children: ReactNode; rubalise?: boolean }) {
  return (
    <>
      <LienEvitement />
      {rubalise && <Rubalise />}
      <NavPublique />
      <main id="contenu" tabIndex={-1} className="outline-none">{children}</main>
      <PiedDePage />
    </>
  );
}
