/** Pages légales : textes de src/data/legal.ts (brouillons à faire relire avant publication). */
import type { ReactNode } from 'react';
import { PagePublique } from '../components/PagePublique';
import { useMeta } from '../lib/meta';
import { CONTACT_EMAIL } from '../config';
import { HEBERGEUR_VERCEL, MISE_A_JOUR, textesLegaux } from '../data/legal';

const TEXTES = textesLegaux(HEBERGEUR_VERCEL, CONTACT_EMAIL);

/** Rend un texte au format simple : **Intertitre**, puces « - », paragraphes ; l'adresse e-mail devient un lien. */
function Texte({ source }: { source: string }) {
  const lignes = source.split('\n').slice(2); // titre et date sont affichés à part
  const lien = (t: string): ReactNode[] => t.split(CONTACT_EMAIL).flatMap((m, i) => (i ? [<a key={i} className="lien" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, m] : [m]));
  const blocs: ReactNode[] = [];
  let puces: string[] = [];
  const fermer = () => { if (puces.length) { blocs.push(<ul key={blocs.length} className="list-disc space-y-1.5 pl-5">{puces.map((p, i) => <li key={i}>{lien(p)}</li>)}</ul>); puces = []; } };
  for (const l of lignes) {
    if (l.startsWith('- ')) { puces.push(l.slice(2)); continue; }
    fermer();
    if (!l.trim()) continue;
    const t = l.match(/^\*\*(.+)\*\*$/);
    blocs.push(t ? <h2 key={blocs.length} className="!mt-10">{t[1]}</h2> : <p key={blocs.length}>{lien(l)}</p>);
  }
  fermer();
  return <>{blocs}</>;
}

function PageDocument({ titre, chemin, description, cle }: { titre: string; chemin: string; description: string; cle: keyof typeof TEXTES }) {
  useMeta(`${titre} · Aplomb`, description, { chemin });
  return (
    <PagePublique>
      <article className="mx-auto max-w-doc px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
        <p className="mono text-[13px] text-gris-fonce">Dernière mise à jour : <time dateTime="2026-12-12">{MISE_A_JOUR}</time>.</p>
        <h1 className="mt-3 text-[44px] leading-none sm:text-[56px]">{titre}</h1>
        <div className="mt-8 space-y-3 text-[16.5px] leading-relaxed [&_h2]:mb-1 [&_h2]:text-[26px]"><Texte source={TEXTES[cle]} /></div>
      </article>
    </PagePublique>
  );
}

export const MentionsLegales = () => <PageDocument cle="mentions-legales" titre="Mentions légales" chemin="/mentions-legales" description="Mentions légales du site Aplomb : éditeur, hébergeur, propriété intellectuelle, responsabilité." />;
export const CGU = () => <PageDocument cle="cgu" titre="Conditions générales d'utilisation" chemin="/cgu" description="Conditions générales d'utilisation du site Aplomb, projet de démonstration." />;
export const Confidentialite = () => <PageDocument cle="confidentialite" titre="Politique de confidentialité" chemin="/confidentialite" description="Données traitées, finalités, durées, destinataires et droits : la politique de confidentialité d'Aplomb." />;
