import { useEffect, useRef, useState } from 'react';
import { euros, lireNombre } from '../lib/format';
import { mouvementReduit } from '../lib/hooks';

/**
 * Moment signature : au défilement, chaque morceau de la note se surligne
 * et devient une ligne du devis ; le total se construit ; ce qui manque reste en rouge.
 */
const MORCEAUX = [
  { texte: 'Carrelage sol 12 m²', ligne: { rub: 'Carrelage', lib: 'Pose carrelage sol', q: '12 m²', n: 12, pu: 38, total: 456 } },
  { texte: 'faïence murs 18 m²', ligne: { rub: 'Faïence', lib: 'Pose faïence murs', q: '18 m²', n: 18, pu: 42, total: 756 } },
  { texte: "Déposer l'ancien lavabo", ligne: { rub: 'Dépose', lib: 'Dépose ancien lavabo', q: '1 u', n: 1, pu: null, total: null } },
  { texte: 'Prévoir 2 jours', ligne: { rub: 'Durée', lib: 'Durée estimée', q: '2 jours', n: 2, pu: null, total: null } },
] as const;

function useProgression(ref: React.RefObject<HTMLElement>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (mouvementReduit()) { setP(1); return; }
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const course = r.height - window.innerHeight;
      setP(Math.min(1, Math.max(0, -r.top / Math.max(1, course))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(maj); };
    maj();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [ref]);
  return p;
}

export function NoteVersDevis() {
  const ref = useRef<HTMLElement>(null);
  const p = useProgression(ref);
  // 4 morceaux entre 8 % et 72 % de la course, puis le bilan
  const actif = (i: number) => p >= 0.08 + i * 0.16;
  const n = MORCEAUX.filter((_, i) => actif(i)).length;
  const [prix, setPrix] = useState<Record<number, number>>({});
  const [edition, setEdition] = useState<number | null>(null);
  const [saisie, setSaisie] = useState('');
  const totalLigne = (i: number) => MORCEAUX[i].ligne.total ?? (prix[i] !== undefined ? prix[i] * MORCEAUX[i].ligne.n : null);
  const total = MORCEAUX.slice(0, n).reduce((s, _, i) => s + (totalLigne(i) ?? 0), 0);
  const manquants = MORCEAUX.filter((_, i) => totalLigne(i) === null).length;
  const valider = (i: number) => { const v = lireNombre(saisie); if (v !== null && v > 0) setPrix((x) => ({ ...x, [i]: v })); setEdition(null); setSaisie(''); };
  const bilan = p >= 0.8;
  const imprime = Math.min(1, Math.max(0, (p - 0.04) / 0.74)); // part du ticket sortie de l'imprimante
  const dents = Array.from({ length: 41 }, (_, i) => `${(i / 40) * 100}% ${i % 2 ? '100%' : 'calc(100% - 8px)'}`).join(', ');

  return (
    <section ref={ref} aria-labelledby="t-scene" className="relative h-[320vh] border-b border-filet bg-papier motion-reduce:h-auto">
      <div className="sticky top-0 flex min-h-[100svh] items-center motion-reduce:static">
        <div className="mx-auto grid w-full max-w-page gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 id="t-scene" className="max-w-[16ch] text-[34px] leading-[1] sm:text-[48px]">Ce que vous notez devient le devis.</h2>
            <figure className="mt-6 rounded border border-encre bg-blanc p-5 sm:mt-8">
              <figcaption className="text-[13px] font-semibold text-gris-fonce">Note prise sur le chantier</figcaption>
              <p className="mt-2 text-[17px] leading-[1.9] sm:text-[19px]">
                Mme Lefort, salle de bain rdc.{' '}
                {MORCEAUX.map((m, i) => (
                  <span key={m.texte}>
                    <mark className={`rounded-sm px-0.5 text-encre transition-colors duration-300 ${actif(i) ? (m.ligne.pu === null ? 'bg-alerte-fond shadow-[inset_0_-2px_0_var(--alerte)]' : 'bg-osb') : 'bg-transparent'}`}>{m.texte}</mark>
                    {i === 0 ? ', ' : '. '}
                  </span>
                ))}
                Joints à voir.
              </p>
            </figure>
          </div>

          <div className="self-center">
            {/* Imprimante thermique : le devis sort de la fente ligne par ligne au défilement */}
            <div className="relative z-10 mx-[-18px]" aria-hidden="true">
              <div className="relative h-[86px] rounded-t-[14px] border-[1.5px] border-encre bg-[linear-gradient(180deg,#2a3c5c_0%,#12233f_55%,#0c1830_100%)] shadow-[0_10px_18px_-10px_rgba(18,35,63,.7)]">
                {/* capot du rouleau, avec le papier visible */}
                <div className="absolute left-1/2 top-[10px] h-[34px] w-[62%] -translate-x-1/2 rounded-[10px] border border-white/10 bg-[linear-gradient(180deg,#34486b,#1b2c4a)]">
                  <div className="absolute inset-x-[10%] top-[8px] h-[16px] rounded-full bg-[linear-gradient(180deg,#ffffff,#dfe5ec_60%,#b9c3cf)] shadow-[inset_0_-2px_3px_rgba(0,0,0,.25)]" />
                </div>
                {/* marque, voyant, bouton d'avance */}
                <span className="absolute left-4 top-[16px] font-titre text-[15px] text-papier">Aplomb</span>
                <span className="absolute left-4 top-[36px] text-[10.5px] text-papier/60">Devis</span>
                <span className={`absolute right-[52px] top-[19px] h-2.5 w-2.5 rounded-full ${imprime > 0 && imprime < 1 ? 'bg-[#7CFC9A] shadow-[0_0_8px_#7CFC9A]' : 'bg-osb'}`} />
                <span className="absolute right-4 top-[13px] h-[22px] w-[22px] rounded-full border border-white/20 bg-[linear-gradient(180deg,#3b4f74,#1a2a46)]" />
                {/* fente de sortie */}
                <div className="absolute inset-x-[18px] bottom-[10px] h-[8px] rounded-full bg-[#050b17] shadow-[inset_0_2px_3px_rgba(0,0,0,.8)]" />
              </div>
            </div>
            <div className="relative mx-[2px] -mt-[14px]">
            <div
              className="pt-[6px]"
              style={{ clipPath: `inset(0 0 ${((1 - imprime) * 100).toFixed(2)}% 0)` }}
            >
            <div className="bg-blanc pb-5 shadow-[0_14px_24px_-16px_rgba(18,35,63,.5)]" style={{ clipPath: `polygon(0 0, 100% 0, ${dents.split(', ').reverse().join(', ')})` }}>
            <div className="border-x border-filet" role="table" aria-label="Devis en préparation">
              <div role="row" className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-encre px-4 py-2.5 text-[13px] font-semibold text-gris-fonce sm:grid-cols-[110px_1fr_70px_96px]">
                <span role="columnheader" className="hidden sm:block">Rubrique</span><span role="columnheader">Libellé</span><span role="columnheader">Qté</span><span role="columnheader" className="text-right">Total HT</span>
              </div>
              {MORCEAUX.map((m, i) => (
                <div role="row" key={m.texte} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-dashed border-filet px-4 py-3 text-[15px] sm:grid-cols-[110px_1fr_70px_96px]">
                  <span role="cell" className="hidden font-semibold sm:block">{m.ligne.rub}</span>
                  <span role="cell">{m.ligne.lib}</span>
                  <span role="cell" className="mono text-[14px]">{m.ligne.q}</span>
                  <span role="cell" className="text-right">
                    {edition === i ? (
                      <input
                        autoFocus inputMode="decimal" aria-label={`Prix unitaire, ${m.ligne.lib}`} placeholder={m.ligne.n > 1 ? '€ / jour' : '€'}
                        value={saisie} onChange={(e) => setSaisie(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') valider(i); if (e.key === 'Escape') { setEdition(null); setSaisie(''); } }}
                        onBlur={() => valider(i)}
                        className="champ mono h-8 min-h-0 w-[96px] text-right text-[14px]"
                      />
                    ) : totalLigne(i) === null ? (
                      <button type="button" onClick={() => { setEdition(i); setSaisie(''); }} aria-label={`Prix à confirmer pour ${m.ligne.lib} : saisir le prix`}
                        className="inline-flex h-7 items-center whitespace-nowrap rounded border border-alerte bg-alerte-fond px-2 text-[13px] font-semibold texte-alerte hover:bg-alerte hover:text-blanc">à confirmer</button>
                    ) : m.ligne.pu === null ? (
                      <button type="button" onClick={() => { setEdition(i); setSaisie(String(prix[i]).replace('.', ',')); }} aria-label={`Modifier le prix, ${m.ligne.lib}`} className="mono underline decoration-dotted underline-offset-4">{euros(totalLigne(i)!)}</button>
                    ) : <span className="mono">{euros(totalLigne(i)!)}</span>}
                  </span>
                </div>
              ))}
              <div className="flex items-baseline justify-between px-4 pb-1 pt-3">
                <span className="text-[15px] font-semibold">{manquants ? 'Total HT partiel' : 'Total HT'}</span>
                <span className="chiffre text-[26px]" aria-live="polite">{euros(total)}</span>
              </div>
            </div>
            </div>
            </div>
            </div>
            <p className={`mt-6 flex items-start gap-2 text-[15px] font-semibold transition-opacity duration-500 ${manquants ? 'texte-alerte' : 'text-encre'} ${bilan ? 'opacity-100' : 'opacity-0'}`} aria-live="polite">
              <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${manquants ? 'bg-alerte' : 'bg-encre'}`} aria-hidden="true" />
              {manquants === 2 && "Deux prix manquent : cliquez sur « à confirmer » pour les saisir. Aplomb n'invente aucun prix."}
              {manquants === 1 && "Encore un prix à confirmer. Aplomb n'invente aucun prix."}
              {manquants === 0 && 'Tous les prix sont confirmés : le devis est prêt à relire.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
