import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/** Mobile : « Voir une démo » reste sous le pouce une fois le hero passé, sauf près du bas de page. */
export function CtaMobile() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const f = () => {
      const bas = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setV(window.scrollY > window.innerHeight * 0.9 && bas > 700);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-encre bg-papier px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 ease-sortie lg:hidden ${v ? 'translate-y-0' : 'translate-y-full'}`} aria-hidden={!v}>
      <Link to="/demo" className="btn btn-osb w-full" tabIndex={v ? 0 : -1}>Voir une démo</Link>
    </div>
  );
}
