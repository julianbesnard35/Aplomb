import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { LienAncre } from './LienAncre';

const SECTIONS = [
  { id: 'comment-ca-marche', label: 'Comment ça marche' },
  { id: 'calculateur', label: 'Le calculateur' },
];

function useSectionActive(actif: boolean) {
  const [id, setId] = useState('');
  useEffect(() => {
    if (!actif) { setId(''); return; }
    const els = ['comment-ca-marche', 'calculateur', 'faq'].map((s) => document.getElementById(s)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setId(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));
    const onScroll = () => { if (window.scrollY < 200) setId(''); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, [actif]);
  return id;
}

function MenuMobile({ ouvert, onFermer }: { ouvert: boolean; onFermer: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const el = ref.current!;
    const f = () => Array.from(el.querySelectorAll<HTMLElement>('a,button'));
    f()[0]?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer();
      if (e.key === 'Tab') {
        const l = f(); const [a, z] = [l[0], l[l.length - 1]];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [ouvert, onFermer]);
  if (!ouvert) return null;
  const grand = 'block border-b border-filet py-5 font-titre text-[34px] leading-none';
  return (
    <div ref={ref} id="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu" className="fond-grille fixed inset-0 z-[60] flex flex-col overflow-y-auto px-5 pb-8 lg:hidden">
      <div className="flex h-[var(--nav-h)] items-center justify-between">
        <Link to="/" onClick={onFermer} aria-label="Aplomb, accueil"><Logo /></Link>
        <button className="btn btn-contour h-11 w-11 px-0 text-[24px]" onClick={onFermer} aria-label="Fermer le menu">×</button>
      </div>
      <nav className="mt-6" aria-label="Menu principal">
        {SECTIONS.map((s) => <LienAncre key={s.id} id={s.id} className={grand} onClick={onFermer}>{s.label}</LienAncre>)}
        <LienAncre id="faq" className={grand} onClick={onFermer}>Questions fréquentes</LienAncre>
        <Link to="/demo" className={grand} onClick={onFermer}>Voir une démo</Link>
      </nav>
      <div className="mt-auto grid gap-3 pt-10">
        <Link to="/demo" className="btn btn-osb" onClick={onFermer}>Voir une démo</Link>
        <Link to="/connexion" className="btn btn-contour" onClick={onFermer}>Se connecter</Link>
      </div>
    </div>
  );
}

export function NavPublique() {
  const loc = useLocation();
  const actif = useSectionActive(loc.pathname === '/');
  const [defile, setDefile] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const f = () => setDefile(window.scrollY > 8);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const lien = 'relative py-2 text-[15px] font-medium text-encre underline-offset-[6px] decoration-[1.5px] hover:underline';
  return (
    <>
      <header className={`sticky top-0 z-50 bg-papier transition-[border-color] duration-200 ${defile ? 'border-b border-filet' : 'border-b border-transparent'}`}>
        <div className="mx-auto flex h-[var(--nav-h)] max-w-page items-center justify-between gap-6 px-5 sm:px-8">
          <Link to="/" aria-label="Aplomb, accueil" className="shrink-0"><Logo vivant /></Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
            {SECTIONS.map((s) => (
              <LienAncre key={s.id} id={s.id} className={`${lien} ${actif === s.id ? 'underline' : ''}`} aria-current={actif === s.id ? 'true' : undefined}>{s.label}</LienAncre>
            ))}
            <NavLink to="/demo" className={({ isActive }) => `${lien} ${isActive ? 'underline' : ''}`}>Voir une démo</NavLink>
            <Link to="/connexion" className="btn btn-contour btn-petit min-h-[40px] px-4">Se connecter</Link>
          </nav>
          <button className="btn btn-contour btn-petit lg:hidden" onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="menu-mobile">
            <span className="flex flex-col gap-[4px]" aria-hidden="true"><span className="h-[1.5px] w-4 bg-encre" /><span className="h-[1.5px] w-4 bg-encre" /><span className="h-[1.5px] w-4 bg-encre" /></span>
            Menu
          </button>
        </div>
      </header>
      <MenuMobile ouvert={menu} onFermer={() => setMenu(false)} />
    </>
  );
}
