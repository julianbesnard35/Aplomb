/** Le temps libéré remplit un seau de sable ; sa valeur s'empile en pièces (1 pièce = 1 000 €). */
export function SeauPieces({ heuresAn, valeur }: { heuresAn: number; valeur: number }) {
  const niveau = Math.min(1, heuresAn / 900);
  const pieces = Math.min(40, Math.round(valeur / 1000));
  const piles = Array.from({ length: Math.ceil(pieces / 10) }, (_, i) => Math.min(10, pieces - i * 10));
  const hSable = 64 * niveau;
  return (
    <div className="flex items-end gap-5" aria-hidden="true">
      <svg viewBox="0 0 84 92" className="h-[92px] w-[84px] shrink-0">
        <defs><clipPath id="seau-int"><path d="M14 18 L70 18 L63 86 L21 86 Z" /></clipPath></defs>
        <path d="M18 18 Q42 -6 66 18" fill="none" stroke="var(--encre)" strokeWidth="2" />
        <g clipPath="url(#seau-int)">
          <rect x="0" y={86 - hSable} width="84" height={hSable + 2} fill="#c9a56b" style={{ transition: 'y .45s cubic-bezier(.34,1.56,.64,1), height .45s cubic-bezier(.34,1.56,.64,1)' }} />
          <path d={`M10 ${86 - hSable} q8 -4 16 0 t16 0 t16 0 t16 0 t16 0`} fill="none" stroke="#a98447" strokeWidth="1.5" style={{ transition: 'd .45s' }} />
        </g>
        <path d="M12 18 L72 18 L64 88 L20 88 Z" fill="none" stroke="var(--encre)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M15 34 H69" stroke="var(--encre)" strokeWidth="1" opacity=".35" />
      </svg>
      <div className="flex min-h-[92px] items-end gap-1.5">
        {piles.map((n, i) => (
          <div key={i} className="flex flex-col-reverse">
            {Array.from({ length: n }, (_, j) => (
              <span key={j} className="-mt-[5px] block h-[10px] w-[30px] rounded-[50%] border border-encre bg-[#e7c46a] shadow-[inset_0_-2px_0_#b8902f]"
                style={{ animation: 'piece .35s cubic-bezier(.34,1.56,.64,1) both', animationDelay: `${j * 25}ms` }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
