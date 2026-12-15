import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PagePublique } from '../components/PagePublique';
import { PlancheOSB } from '../components/PlanAnime';
import { MetreRuban } from '../components/MetreRuban';
import { Calculateur } from '../components/Calculateur';
import { FAQ } from '../components/FAQ';
import { BoutonHaut } from '../components/BoutonHaut';
import { NoteVersDevis } from '../components/NoteVersDevis';
import { EssaiDevis } from '../components/EssaiDevis';
import { CtaMobile } from '../components/CtaMobile';
import { PlombFinal } from '../components/PlombFinal';
import { allerA } from '../components/LienAncre';
import { useEnVue } from '../lib/hooks';
import { useMeta } from '../lib/meta';
import { HASH } from '../lib/routeur';

const ETAPES = [
  { titre: 'Notez', texte: 'Mesures, travaux, remarques : tout au même endroit.' },
  { titre: "Aplomb s'occupe du reste", texte: "De la fiche chantier jusqu'au devis, puis à la facture. Tout le circuit est simplifié." },
  { titre: 'Vous validez', texte: 'Vous relisez, vous envoyez.' },
];

function Etapes() {
  const [ref, vu] = useEnVue<HTMLOListElement>(0.4);
  return (
    <ol ref={ref} className="relative grid gap-10 md:grid-cols-3 md:gap-8">
      {/* Trait qui relie les pastilles : horizontal sur ordinateur, vertical sur mobile */}
      <span aria-hidden="true" className="absolute left-[21px] top-[22px] hidden h-[1.5px] origin-left bg-encre transition-transform duration-[1200ms] ease-trace md:block" style={{ right: 'calc(33.33% - 21px)', transform: vu ? 'scaleX(1)' : 'scaleX(0)' }} />
      {ETAPES.map((e, i) => (
        <li key={e.titre} className="relative flex gap-5 md:block">
          {i < ETAPES.length - 1 && (
            <span aria-hidden="true" className="absolute left-[21px] top-[22px] -bottom-[62px] w-[1.5px] origin-top bg-encre transition-transform duration-700 ease-trace md:hidden" style={{ transform: vu ? 'scaleY(1)' : 'scaleY(0)', transitionDelay: `${i * 0.6}s` }} />
          )}
          <span className="chiffre relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-encre bg-osb text-[17px]" aria-hidden="true">{i + 1}</span>
          <div className="md:mt-6">
            <h3 className="text-[30px] sm:text-[34px]"><span className="sr-only">Étape {i + 1} : </span>{e.titre}</h3>
            <p className="mt-3 max-w-[32ch] text-[17px] leading-relaxed text-gris-fonce">{e.texte}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}


export default function Accueil() {
  useMeta(
    'Aplomb : le logiciel métier des artisans pour les devis et les factures, qui vous fait gagner du temps',
    'Aplomb aide les artisans à passer de la note prise sur chantier au devis, puis à la facture. Vous relisez, vous envoyez.',
  );
  const loc = useLocation();
  useEffect(() => {
    const ancre = (loc.state as { ancre?: string } | null)?.ancre ?? (!HASH && loc.hash ? loc.hash.slice(1) : '');
    if (ancre) requestAnimationFrame(() => allerA(ancre));
  }, [loc]);

  return (
    <PagePublique>
      {/* ---------- Hero ---------- */}
      <section className="fond-grille border-b border-filet">
        <div className="mx-auto grid max-w-page items-center gap-10 px-5 pb-14 pt-8 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24 lg:pt-16">
          <div>
            <h1 className="text-[38px] leading-[1] tracking-[-0.03em] sm:text-[52px] lg:text-[64px] lg:leading-[0.98]">
              Prenez des notes de votre chantier.<br />
              Rentrez-les dans Aplomb.<br />
              Le devis est prêt.
            </h1>
            <p className="mt-6 max-w-[34ch] text-[20px] font-semibold leading-snug sm:text-[22px]">
              Le logiciel métier des artisans pour les devis et les factures, qui vous fait gagner du temps.
            </p>
            <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-gris-fonce">
              Une minute sur place. Mesures, travaux, remarques : tout au même endroit. Vous relisez, vous envoyez.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/demo" className="btn btn-osb">Voir une démo</Link>
              <Link to="/connexion" className="btn btn-contour bg-papier">Se connecter</Link>
            </div>
          </div>
          <PlancheOSB />
        </div>
      </section>

      <NoteVersDevis />

      {/* ---------- Étapes ---------- */}
      <section id="comment-ca-marche" tabIndex={-1} className="scroll-mt-20 outline-none">
        <div className="mx-auto max-w-page px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="max-w-[18ch] text-[36px] sm:text-[48px]">De la note au devis, en trois temps.</h2>
          <div className="mt-12"><Etapes /></div>
          <div className="mt-16"><MetreRuban /></div>
        </div>
      </section>

      {/* ---------- Besoin artisan + essai sur place ---------- */}
      <section className="sur-osb bg-osb">
        <div className="mx-auto grid max-w-page items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1fr] lg:py-24">
          <div>
            <h2 className="text-[38px] leading-[1] sm:text-[52px]">Vous quittez le chantier, tout est noté. Le devis part en un clic.</h2>
            <p className="mt-6 max-w-[44ch] text-[18px] leading-relaxed">
              Plus rien à reconstituer de mémoire. Ce que vous notez sur place est tout de suite dans le devis. Prix, contenu, envoi : vous êtes le seul décisionnaire.
            </p>
            <p className="mt-6 text-[15px] font-semibold">Essayez : il manque un prix.</p>
          </div>
          <EssaiDevis />
        </div>
      </section>

      {/* ---------- Votre temps ---------- */}
      <section id="calculateur" tabIndex={-1} className="fond-grille scroll-mt-20 border-b border-filet outline-none">
        <div className="mx-auto max-w-page px-5 py-16 sm:px-8 lg:py-24">
          <h2 className="max-w-[20ch] text-[36px] sm:text-[52px]">Moins de gestion administrative. Plus de réalisation.</h2>
          <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed text-gris-fonce">
            Pouvoir se concentrer sur l'essentiel : votre métier. Aplomb prend la saisie, vous gardez la main de A à Z.
          </p>
          <div className="mt-10"><Calculateur /></div>
          <p className="mt-4 text-[14px] text-gris-fonce">
            Estimation indicative, calculée avec vos chiffres et vos hypothèses.
          </p>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" tabIndex={-1} className="scroll-mt-20 outline-none">
        <div className="mx-auto grid max-w-page gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_2fr] lg:py-24">
          <h2 className="text-[36px] sm:text-[48px]">Questions fréquentes</h2>
          <FAQ />
        </div>
      </section>

      {/* ---------- Bandeau final ---------- */}
      <section className="sur-osb planche-osb border-y border-encre">
        <div className="mx-auto flex max-w-page flex-col items-start gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:pb-20 lg:pt-44">
          <h2 className="max-w-[16ch] text-[40px] leading-[1] sm:text-[56px]">Voyez-le sur un vrai cas de salle de bain.</h2>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="relative"><PlombFinal /><Link to="/demo" className="btn btn-encre">Voir une démo</Link></span>
            <Link to="/connexion" className="lien text-[15px] font-medium decoration-encre/40">Déjà un compte ? Se connecter</Link>
          </div>
        </div>
      </section>
      <BoutonHaut />
      <CtaMobile />
    </PagePublique>
  );
}
