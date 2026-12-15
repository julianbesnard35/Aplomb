import { usePendule } from '../lib/pendule';

/** Fil à plomb (trait vertical + losange pointe en bas, OSB). « vivant » : il oscille avec le défilement. */
export function FilAPlomb({ className = 'h-7 w-[18px]', fil = 'var(--bois)', vivant = false }: { className?: string; fil?: string; vivant?: boolean }) {
  const ref = usePendule<SVGGElement>(vivant ? 1 : 0);
  return (
    <svg viewBox="0 0 18 28" className={`${className} overflow-visible`} aria-hidden="true">
      <circle cx="9" cy="0.8" r="1.2" fill={fil} />
      <g ref={vivant ? ref : undefined} style={{ transform: 'rotate(var(--angle, 0rad))', transformOrigin: '9px 0.8px', transformBox: 'view-box' }}>
        <line x1="9" y1="0.5" x2="9" y2="13" stroke={fil} strokeWidth="1.5" strokeLinecap="square" />
        <path d="M9 12 L15 18.5 L9 27 L3 18.5 Z" fill="var(--osb)" stroke="var(--encre)" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Logo({ blanc = false, className = '', vivant = false }: { blanc?: boolean; className?: string; vivant?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <FilAPlomb fil={blanc ? 'var(--osb)' : 'var(--bois)'} vivant={vivant} />
      <span className={`font-titre text-[26px] font-bold leading-none tracking-[-0.02em] ${blanc ? 'text-papier' : 'text-encre'}`}>Aplomb</span>
    </span>
  );
}
