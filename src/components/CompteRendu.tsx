import { useState } from 'react';
import type { Chantier } from '../data/exemple';
import { date } from '../lib/format';
import { useToast } from '../store/toast';

const heure = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const TYPES = { note: ['Note', 'bg-pale text-encre border-filet'], choix: ['Choix retenu', 'bg-osb text-encre border-osb'], devis: ['Devis', 'bg-encre text-papier border-encre'] } as const;

/** Compte rendu d'un chantier : ce qui a été noté (toutes les versions) et ce qui a été décidé. */
export function CompteRendu({ c, nomClient }: { c: Chantier; nomClient: string }) {
  const { toast } = useToast();
  const [noteOuverte, setNoteOuverte] = useState<number | null>(null);
  const notes = c.notes?.length ? c.notes : [{ date: c.maj, texte: c.note }];
  const journal = [...(c.journal ?? [])].reverse();

  const texte = () => [
    `Compte rendu : ${c.titre}, ${nomClient} (${c.id})`,
    '',
    'Notes :',
    ...notes.map((n, i) => `- Version ${i + 1}, ${date(n.date)} ${heure(n.date)} : ${n.texte}`),
    '',
    'Modifications retenues :',
    ...(c.journal ?? []).map((j) => `- ${date(j.date)} ${heure(j.date)} : ${j.texte}`),
  ].join('\n');

  const copier = async () => {
    try { await navigator.clipboard.writeText(texte()); toast('Compte rendu copié'); }
    catch { toast('Le navigateur refuse la copie : sélectionnez le texte à la main.', { ton: 'alerte' }); }
  };

  return (
    <section aria-labelledby="t-cr" className="mt-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="t-cr" className="text-[26px]">Compte rendu du chantier</h2>
          <p className="text-[14px] text-gris-fonce">Ce qui a été noté, et chaque choix retenu depuis.</p>
        </div>
        <button className="btn btn-contour btn-petit" onClick={copier}>Copier le compte rendu</button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="carte p-4">
          <h3 className="text-[19px]">Historique des notes <span className="mono text-[13px] font-medium text-gris-fonce">{notes.length}</span></h3>
          <ol className="mt-3 space-y-3">
            {[...notes].reverse().map((n, k) => {
              const i = notes.length - 1 - k;
              const derniere = i === notes.length - 1;
              const ouverte = derniere || noteOuverte === i;
              return (
                <li key={i} className={`rounded border px-3 py-2.5 ${derniere ? 'border-osb bg-osb/15' : 'border-filet'}`}>
                  <button className="flex w-full items-baseline justify-between gap-3 text-left" onClick={() => !derniere && setNoteOuverte(ouverte ? null : i)} aria-expanded={ouverte}>
                    <span className="font-semibold">Version {i + 1}{derniere && ' (actuelle)'}</span>
                    <span className="mono text-[12.5px] text-gris-fonce">{date(n.date)} {heure(n.date)}</span>
                  </button>
                  {ouverte && <p className="mt-1.5 border-l-[3px] border-osb pl-3 text-[14.5px] leading-relaxed">{n.texte}</p>}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="carte p-4">
          <h3 className="text-[19px]">Modifications retenues</h3>
          {journal.length ? (
            <ol className="relative mt-3 border-l-[1.5px] border-filet pl-5">
              {journal.map((j, i) => {
                const [lib, cls] = TYPES[j.type];
                return (
                  <li key={i} className="relative pb-4 last:pb-0">
                    <span className="absolute -left-[26.5px] top-1.5 h-2.5 w-2.5 rounded-full border-[1.5px] border-encre bg-papier" aria-hidden="true" />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex h-5 items-center rounded border px-1.5 text-[11.5px] font-semibold ${cls}`}>{lib}</span>
                      <span className="mono text-[12.5px] text-gris-fonce">{date(j.date)} {heure(j.date)}</span>
                    </div>
                    <p className="mt-1 text-[14.5px]">{j.texte}</p>
                  </li>
                );
              })}
            </ol>
          ) : <p className="mt-2 text-[14px] text-gris-fonce">Aucune modification pour l'instant.</p>}
        </div>
      </div>
    </section>
  );
}
