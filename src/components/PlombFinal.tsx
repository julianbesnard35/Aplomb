import { useEnVue } from '../lib/hooks';
import { usePendule } from '../lib/pendule';

/** Le fil à plomb descend du haut du bandeau jusqu'au bouton, puis vit avec le défilement. */
export function PlombFinal() {
  const [ref, vu] = useEnVue<HTMLDivElement>(0.6);
  const pendule = usePendule<SVGGElement>(1.6);
  return (
    <div ref={ref} className="pointer-events-none absolute bottom-full left-1/2 hidden h-[140px] w-10 -translate-x-1/2 lg:block" aria-hidden="true">
      <svg viewBox="0 0 40 140" className="h-full w-full overflow-visible">
        <g ref={pendule} style={{ transform: 'rotate(var(--angle, 0rad))', transformOrigin: '20px 0px', transformBox: 'view-box' }}>
          <line x1="20" y1="0" x2="20" y2="112" stroke="var(--bois)" strokeWidth="1.5"
            pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: vu ? 0 : 1, transition: 'stroke-dashoffset 1s cubic-bezier(.6,0,.3,1)' }} />
          <path d="M20 108 L30 122 L20 138 L10 122 Z" fill="var(--osb)" stroke="var(--encre)" strokeWidth="1.5" strokeLinejoin="round"
            style={{ transform: vu ? 'none' : 'translateY(-112px)', opacity: vu ? 1 : 0, transition: 'transform 1s cubic-bezier(.6,0,.3,1), opacity .2s' }} />
        </g>
      </svg>
    </div>
  );
}
