import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { mouvementReduit, useEnVue } from '../lib/hooks';

/**
 * Plan SVG d'une salle de bain 4 m × 3 m. Se trace à l'entrée à l'écran (une fois),
 * puis se mesure au survol ou au toucher. Échelle : 130 unités = 1 m.
 */
const PX_M = 130;
const MUR = { x0: 40, y0: 30, x1: 560, y1: 420 };
const fmt = (n: number) => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Etat = 'complet' | 'moitie';

function Etiquette({ x, y, texte, ancre = 'middle', alerte = false }: { x: number; y: number; texte: string; ancre?: 'start' | 'middle' | 'end'; alerte?: boolean }) {
  const w = texte.length * 11.5 + 16;
  const rx = ancre === 'middle' ? x - w / 2 : ancre === 'end' ? x - w : x;
  return (
    <g>
      <rect x={rx} y={y - 16} width={w} height={30} rx={2} fill={alerte ? 'var(--blanc)' : 'var(--osb)'} stroke={alerte ? 'var(--alerte)' : 'none'} strokeWidth={1.5} />
      <text x={rx + w / 2} y={y + 6} textAnchor="middle" className="mono" fontSize="19" fill={alerte ? 'var(--alerte-texte)' : 'var(--encre)'}>{texte}</text>
    </g>
  );
}

function Cote({ horizontale, delai }: { horizontale: boolean; delai: number }) {
  const s = { animationDelay: `${delai}s` };
  if (horizontale) {
    const y = -10;
    return (
      <g>
        <path className="trace" pathLength={1} style={s} d={`M${MUR.x0} ${y}H${MUR.x1}M${MUR.x0 - 6} ${y + 6}l12 -12M${MUR.x1 - 6} ${y + 6}l12 -12`} stroke="var(--encre)" strokeWidth={1.5} fill="none" />
        <g className="apparait" style={{ animationDelay: `${delai + 0.6}s` }}><Etiquette x={300} y={y} texte="4,00 m" /></g>
      </g>
    );
  }
  const x = 8;
  return (
    <g>
      <path className="trace" pathLength={1} style={s} d={`M${x} ${MUR.y0}V${MUR.y1}M${x - 6} ${MUR.y0 + 6}l12 -12M${x - 6} ${MUR.y1 + 6}l12 -12`} stroke="var(--encre)" strokeWidth={1.5} fill="none" />
      <g className="apparait" style={{ animationDelay: `${delai + 0.6}s` }} transform={`rotate(-90 ${x} 225)`}><Etiquette x={x} y={225} texte="3,00 m" /></g>
    </g>
  );
}

export function PlanAnime({ mesure = true, etat = 'complet', className = '' }: { mesure?: boolean; etat?: Etat; className?: string }) {
  const [refVue, vu] = useEnVue<HTMLDivElement>(0.3);
  const svgRef = useRef<SVGSVGElement>(null);
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const [pret, setPret] = useState(false); // la mesure s'active une fois le plan tracé

  useEffect(() => {
    if (!vu) return;
    if (mouvementReduit()) { setPret(true); return; }
    const t = setTimeout(() => setPret(true), 2600);
    return () => clearTimeout(t);
  }, [vu]);

  const moitie = etat === 'moitie';
  const d = (s: number) => ({ animationDelay: `${s}s` });

  const placer = (e: RPointerEvent<SVGSVGElement>) => {
    if (!mesure || !pret) return;
    const svg = svgRef.current!;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    if (p.x < MUR.x0 - 30 || p.x > MUR.x1 + 30 || p.y < MUR.y0 - 30 || p.y > MUR.y1 + 30) { setVisible(false); return; }
    setPt({ x: Math.min(MUR.x1, Math.max(MUR.x0, p.x)), y: Math.min(MUR.y1, Math.max(MUR.y0, p.y)) });
    setVisible(true);
  };

  const dx = pt ? (pt.x - MUR.x0) / PX_M : 0;
  const dy = pt ? (pt.y - MUR.y0) / PX_M : 0;

  return (
    <div ref={refVue} className={`${vu ? 'trace-on' : ''} ${className}`}>
      <svg
        ref={svgRef}
        viewBox="-40 -30 670 490"
        role="img"
        aria-label="Plan d'une salle de bain de 4 mètres sur 3, qui se trace puis se mesure au toucher"
        className="block h-auto w-full select-none"
        style={{ touchAction: mesure ? 'none' : 'auto' }}
        onPointerMove={placer}
        onPointerDown={placer}
        onPointerLeave={() => setVisible(false)}
        onPointerUp={(e) => { if (e.pointerType !== 'mouse') setVisible(false); }}
        onPointerCancel={() => setVisible(false)}
      >
        {/* Grille de repère, tous les 50 cm */}
        {!moitie && (
          <g className="apparait" style={{ ...d(2.6), ['--op' as string]: 0.35 }} stroke="var(--encre)" strokeWidth={1}>
            {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={MUR.x0 + 65 * (i + 1)} y1={MUR.y0} x2={MUR.x0 + 65 * (i + 1)} y2={MUR.y1} />)}
            {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1={MUR.x0} y1={MUR.y0 + 65 * (i + 1)} x2={MUR.x1} y2={MUR.y0 + 65 * (i + 1)} />)}
          </g>
        )}

        <g fill="none" stroke="var(--encre)" strokeLinecap="square" strokeLinejoin="miter">
          {/* 404 : le reste du plan, en pointillés, reste à tracer */}
          {moitie && <path d="M250 420H40V30H560V420H330M250 420V340A80 80 0 0 1 330 420" stroke="var(--filet)" strokeWidth={2.5} strokeDasharray="10 9" />}
          {/* Murs */}
          <path className={moitie ? '' : 'trace'} pathLength={1} style={moitie ? { strokeDasharray: 1, strokeDashoffset: 0.52 } : d(0)} d="M250 420H40V30H560V420H330" strokeWidth={5} />
          {!moitie && (
            <>
              {/* Porte */}
              <path className="trace" pathLength={1} style={d(1.1)} d="M250 420V340A80 80 0 0 1 330 420" strokeWidth={2} />
              {/* Meuble vasque + vasque */}
              <rect className="trace" pathLength={1} style={d(1.5)} x={70} y={50} width={120} height={70} strokeWidth={2} />
              <circle className="trace" pathLength={1} style={d(1.8)} cx={130} cy={85} r={22} strokeWidth={2} />
              {/* Douche */}
              <rect className="trace" pathLength={1} style={d(2.0)} x={400} y={50} width={140} height={140} strokeWidth={2} />
              <path className="trace" pathLength={1} style={d(2.3)} d="M400 50L540 190M540 50L400 190" strokeWidth={1.5} />
              {/* WC : réservoir + cuvette */}
              <rect className="trace" pathLength={1} style={d(2.5)} x={470} y={330} width={60} height={36} strokeWidth={2} />
              <path className="trace" pathLength={1} style={d(2.6)} d="M478 366v22q22 26 44 0v-22" strokeWidth={2} />
              {/* Fenêtre dans le mur du haut (doubles traits sur un mur évidé) */}
              <rect className="trace" pathLength={1} style={d(1.3)} x={225} y={24} width={110} height={12} fill="var(--osb)" strokeWidth={1.5} />
              <path className="trace" pathLength={1} style={d(1.4)} d="M225 30H335" strokeWidth={1.5} />
              {/* Miroir au-dessus de la vasque */}
              <path className="trace" pathLength={1} style={d(1.7)} d="M82 40H178" strokeWidth={1.5} strokeDasharray="0" />
              {/* Robinet de la vasque */}
              <path className="trace" pathLength={1} style={d(1.9)} d="M130 52V62" strokeWidth={2} />
              {/* Douche : bonde et pommeau */}
              <circle className="trace" pathLength={1} style={d(2.35)} cx={470} cy={120} r={7} strokeWidth={1.5} />
              <circle className="trace" pathLength={1} style={d(2.4)} cx={526} cy={64} r={5} strokeWidth={1.5} />
              {/* Sèche-serviettes sur le mur de gauche */}
              <rect className="trace" pathLength={1} style={d(2.7)} x={46} y={190} width={14} height={100} strokeWidth={1.5} />
              <path className="trace" pathLength={1} style={d(2.8)} d="M46 210h14M46 230h14M46 250h14M46 270h14" strokeWidth={1} />
              {/* Lave-linge : caisson + hublot */}
              <rect className="trace" pathLength={1} style={d(2.9)} x={370} y={344} width={72} height={70} strokeWidth={2} />
              <circle className="trace" pathLength={1} style={d(3.0)} cx={406} cy={379} r={22} strokeWidth={1.5} />
            </>
          )}
        </g>

        {!moitie && (
          <>
            {/* Électricité : prises (cercle + 2 barres), interrupteur près de la porte, VMC */}
            <g className="apparait" style={d(3.1)} fill="none" stroke="var(--encre)" strokeWidth={1.5}>
              <g transform="translate(206 44)"><circle r={7} /><path d="M-7 0h14M0 -7v-6" /></g>
              <g transform="translate(456 406)"><circle r={7} /><path d="M-7 0h14M0 7v6" /></g>
              <g transform="translate(226 404)"><circle r={5} fill="var(--encre)" /><path d="M3 -3l10 -10" /></g>
              <g transform="translate(96 372)"><circle r={13} /><path d="M-9 -9l18 18M9 -9l-18 18" /></g>
            </g>
            <g className="apparait mono" style={{ ...d(3.15), ['--op' as string]: 1 }} fontSize="13" fill="var(--gris-fonce)">
              <text x={280} y={56} textAnchor="middle">fenêtre</text>
              <text x={70} y={182}>sèche-serviettes</text>
              <text x={406} y={336} textAnchor="middle">lave-linge</text>
              <text x={116} y={377}>VMC</text>
              <text x={470} y={210} textAnchor="middle">douche 1,08 × 1,08</text>
            </g>
            <Cote horizontale delai={3.2} />
            <Cote horizontale={false} delai={3.6} />
            <g style={{ opacity: mesure && visible ? 0.2 : 1, transition: 'opacity 200ms ease' }}>
            <g className="apparait" style={d(4.2)}>
              <text x={300} y={262} textAnchor="middle" className="mono" fontSize="24" fill="var(--encre)">carrelage sol 12 m²</text>
            </g>
            <g className="apparait" style={d(4.6)}>
              <text x={300} y={298} textAnchor="middle" className="mono" fontSize="20" fill="var(--gris-fonce)">faïence murs 18 m²</text>
            </g>
            </g>
          </>
        )}

        {/* Mesure en direct */}
        {mesure && pt && (
          <g style={{ opacity: visible ? 1 : 0, transition: 'opacity 200ms ease' }} pointerEvents="none">
            <rect x={MUR.x0} y={MUR.y0} width={pt.x - MUR.x0} height={pt.y - MUR.y0} fill="var(--alerte)" fillOpacity={0.08} />
            <line x1={MUR.x0} y1={pt.y} x2={pt.x} y2={pt.y} stroke="var(--alerte)" strokeWidth={2} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
            <line x1={pt.x} y1={MUR.y0} x2={pt.x} y2={pt.y} stroke="var(--alerte)" strokeWidth={2} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
            <circle cx={pt.x} cy={pt.y} r={7} fill="var(--alerte)" stroke="var(--blanc)" strokeWidth={2} />
            <Etiquette alerte x={(MUR.x0 + pt.x) / 2} y={Math.max(MUR.y0 + 18, pt.y - 20)} texte={`${fmt(dx)} m`} />
            <Etiquette alerte x={pt.x + (pt.x > 470 ? -12 : 12)} ancre={pt.x > 470 ? 'end' : 'start'} y={(MUR.y0 + pt.y) / 2 + 4} texte={`${fmt(dy)} m`} />
            <Etiquette alerte x={pt.x + (pt.x > 430 ? -16 : 16)} ancre={pt.x > 430 ? 'end' : 'start'} y={Math.min(MUR.y1 + 10, pt.y + 32)} texte={`${fmt(dx * dy)} m²`} />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Le plan posé sur sa planche OSB, avec ses vis et l'indice de mesure. */
export function PlancheOSB({ mesure = true, indice = true, className = '' }: { mesure?: boolean; indice?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <div className="planche-osb relative rounded border border-encre p-3 sm:p-5" data-outil="crayon">
        {['left-2 top-2', 'right-2 top-2', 'left-2 bottom-2', 'right-2 bottom-2'].map((p) => (
          <span key={p} className={`absolute ${p} h-2.5 w-2.5 rounded-full border border-encre/50 bg-osb-clair`} aria-hidden="true" />
        ))}
        <PlanAnime mesure={mesure} />
      </div>
      {mesure && indice && (
        <figcaption className="mt-3 flex items-center gap-2 text-[14px] text-gris-fonce">
          <span className="inline-block h-2 w-2 rounded-full bg-alerte" aria-hidden="true" />
          Touchez ou survolez le plan : il mesure.
        </figcaption>
      )}
    </figure>
  );
}
