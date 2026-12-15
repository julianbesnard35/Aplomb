import { useId, useMemo, useState } from 'react';
import { arrondiDizaine, calculer, ENTREES_DEFAUT, type EntreesCalcul } from '../lib/calcul';
import { useCompteur } from '../lib/hooks';
import { lireNombre } from '../lib/format';

const nf = (n: number, d = 1) => n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d });

function Curseur({ label, aide, valeur, min, max, pas, unite, onChange, reperes }: {
  label: string; aide?: string; valeur: number; min: number; max: number; pas: number; unite: string;
  onChange: (v: number) => void; reperes: number[];
}) {
  const id = useId();
  const p = ((valeur - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-semibold">{label}</label>
        <output htmlFor={id} className="mono shrink-0 text-[20px]">{nf(valeur)} {unite}</output>
      </div>
      {aide && <p className="mt-0.5 text-[13px] text-gris-fonce">{aide}</p>}
      <input
        id={id} type="range" className="curseur mt-1" min={min} max={max} step={pas} value={valeur}
        style={{ ['--p' as string]: `${p}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${nf(valeur)} ${unite}`}
      />
      <div className="relative -mt-2 h-5" aria-hidden="true">
        {reperes.map((r) => {
          const pr = ((r - min) / (max - min)) * 100;
          return (
            <span key={r} className="absolute top-0 flex flex-col items-center" style={{ left: `calc(${pr}% + ${12 - pr * 0.24}px)`, transform: 'translateX(-50%)' }}>
              <span className="h-1.5 w-[1.5px] bg-gris" />
              <span className="mono text-[11px] text-gris-fonce">{nf(r)}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function ChampHypothese({ label, valeur, onChange, unite }: { label: string; valeur: number; onChange: (v: number) => void; unite: string }) {
  const id = useId();
  const [saisie, setSaisie] = useState(String(valeur));
  const n = lireNombre(saisie);
  const invalide = n === null || n <= 0;
  return (
    <div>
      <label htmlFor={id} className="etiquette text-[13px]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id} className="champ max-w-[110px]" inputMode="decimal" value={saisie} aria-invalid={invalide}
          onChange={(e) => { setSaisie(e.target.value); const v = lireNombre(e.target.value); if (v && v > 0) onChange(v); }}
        />
        <span className="text-[14px] text-gris-fonce">{unite}</span>
      </div>
      {invalide && <p className="erreur-champ">Saisissez un nombre supérieur à 0.</p>}
    </div>
  );
}

export function Calculateur() {
  const [e, setE] = useState<EntreesCalcul>(ENTREES_DEFAUT);
  const r = useMemo(() => calculer(e), [e]);
  const hs = useCompteur(r.heuresSemaine);
  const ha = useCompteur(r.heuresAn);
  const va = useCompteur(arrondiDizaine(r.valeurAn));
  const maj = (k: keyof EntreesCalcul) => (v: number) => setE((x) => ({ ...x, [k]: v }));

  return (
    <div className="grid gap-0 overflow-hidden rounded border border-encre bg-blanc lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-6 p-5 sm:p-8">
        <Curseur
          label="Heures par semaine sur votre gestion administrative"
          valeur={e.heuresSemaine} min={0} max={20} pas={0.5} unite="h" onChange={maj('heuresSemaine')} reperes={[0, 5, 10, 15, 20]}
        />
        <Curseur label="Taux journalier moyen" valeur={e.tauxJournalier} min={100} max={800} pas={10} unite="€" onChange={maj('tauxJournalier')} reperes={[100, 300, 500, 800]} />
        <details className="group border-t border-filet pt-4">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-[14px] text-gris-fonce">
            <span className="mono inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
            Hypothèses de calcul : {nf(e.heuresParJour)} h par jour, {nf(e.semainesParAn)} semaines par an
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <ChampHypothese label="Heures par jour" valeur={e.heuresParJour} onChange={maj('heuresParJour')} unite="h" />
            <ChampHypothese label="Semaines travaillées par an" valeur={e.semainesParAn} onChange={maj('semainesParAn')} unite="sem." />
          </div>
        </details>
      </div>

      <div data-outil="metre" className="sur-osb fond-grille-osb flex flex-col justify-between gap-6 border-t border-encre p-5 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite">
        <div>
          <p className="eyebrow !text-encre">Temps libéré</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <span className="chiffre text-[44px] leading-none sm:text-[56px]">{nf(hs)}</span>
            <span className="text-[17px] font-semibold">h / semaine</span>
          </p>
          <p className="mt-1 text-[17px]"><span className="chiffre">{nf(ha)}</span> h / an</p>
        </div>
        <div className="border-t border-encre/30 pt-5">
          <p className="eyebrow !text-encre">Valeur estimée du temps libéré par an</p>
          <p className="mt-2 chiffre text-[40px] leading-none sm:text-[48px]">≈ {Math.round(va).toLocaleString('fr-FR')} €</p>
        </div>
        <p className="mono text-[12.5px] leading-relaxed">
          {nf(r.heuresSemaine)} h × {nf(e.semainesParAn)} semaines = {nf(r.heuresAn)} h<br />
          {nf(r.heuresAn)} h × {nf(e.tauxJournalier)} € ÷ {nf(e.heuresParJour)} h = {Math.round(r.valeurAn).toLocaleString('fr-FR')} €
        </p>
        <p className="font-titre text-[22px] leading-tight">Moins de charge mentale. Plus de temps pour ce qui compte vraiment.</p>
      </div>
    </div>
  );
}
