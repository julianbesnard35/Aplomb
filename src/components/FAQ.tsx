import { useId, useState } from 'react';
import { FAQ as QUESTIONS_FAQ } from '../data/legal';

const QUESTIONS = QUESTIONS_FAQ;

/** Accordéon accessible : un seul panneau ouvert à la fois. */
export function FAQ() {
  const [ouvert, setOuvert] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="border-t border-encre">
      {QUESTIONS.map(([q, r], i) => {
        const o = ouvert === i;
        return (
          <div key={q} className="border-b border-encre">
            <h3 className="m-0">
              <button
                id={`${base}-b${i}`} aria-expanded={o} aria-controls={`${base}-p${i}`}
                onClick={() => setOuvert(o ? null : i)}
                className="flex min-h-[64px] w-full items-center justify-between gap-6 py-4 text-left font-titre text-[22px] leading-tight sm:text-[26px]"
              >
                <span>{q}</span>
                <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-4 bg-encre" />
                  <span className={`absolute left-1/2 top-0 h-4 w-[1.5px] bg-encre transition-transform duration-200 ${o ? 'scale-y-0' : ''}`} />
                </span>
              </button>
            </h3>
            <div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-b${i}`} className="depli" data-ouvert={o} aria-hidden={!o}>
              <div><p className="max-w-[62ch] pb-6 pr-8 text-[17px] leading-relaxed text-gris-fonce">{r}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
