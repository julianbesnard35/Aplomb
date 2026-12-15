import { useEnVue } from '../lib/hooks';

/** Mètre ruban blanc gradué de 0 à 2 min, qui se déroule quand il entre à l'écran. */
export function MetreRuban() {
  const [ref, vu] = useEnVue<HTMLDivElement>(0.6);
  const graduations = Array.from({ length: 25 }, (_, i) => i); // toutes les 5 s
  return (
    <div ref={ref} data-outil="metre" className="relative pt-14" aria-label="Le tout en 2 minutes" role="img">
      {/* Pastille posée au bout du ruban */}
      <div
        className="absolute right-0 top-0 transition-all duration-500 ease-sortie"
        style={{ opacity: vu ? 1 : 0, transform: vu ? 'none' : 'translateY(-8px)', transitionDelay: vu ? '1.3s' : '0s' }}
      >
        <span className="relative inline-flex h-9 items-center rounded bg-encre px-3 font-titre text-[17px] text-papier">
          Le tout en 2 minutes
          <span className="absolute -bottom-[7px] right-5 h-3 w-3 rotate-45 bg-encre" aria-hidden="true" />
        </span>
      </div>
      <div className="flex items-stretch">
        {/* Boîtier du mètre */}
        <div className="relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded border border-encre bg-osb" aria-hidden="true">
          <span className="h-4 w-4 rounded-full border border-encre bg-papier" />
        </div>
        <div className="relative -ml-px h-[52px] flex-1 overflow-hidden">
          <div
            className="absolute inset-y-[6px] left-0 right-0 origin-left rounded-r border border-l-0 border-encre bg-blanc transition-transform duration-[1300ms] ease-trace"
            style={{ transform: vu ? 'scaleX(1)' : 'scaleX(0)' }}
          >
            {graduations.map((i) => {
              const major = i % 12 === 0;
              const mid = i % 6 === 0;
              return (
                <span
                  key={i}
                  className="absolute top-0 w-[1.5px] bg-encre"
                  style={{ left: `calc(${(i / 24) * 100}% - ${i === 24 ? 2 : 0}px)`, height: major ? 22 : mid ? 15 : 9 }}
                  aria-hidden="true"
                />
              );
            })}
            {[['0', 0], ['1 min', 50], ['2 min', 100]].map(([t, p]) => (
              <span
                key={t}
                className="mono absolute bottom-[3px] whitespace-nowrap text-[12px] text-encre"
                style={{ left: `${p}%`, transform: p === 0 ? 'translateX(5px)' : p === 100 ? 'translateX(calc(-100% - 6px))' : 'translateX(-50%)' }}
                aria-hidden="true"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
