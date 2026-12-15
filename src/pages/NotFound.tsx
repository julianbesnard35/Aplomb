import { Link } from 'react-router-dom';
import { PagePublique } from '../components/PagePublique';
import { PlanAnime } from '../components/PlanAnime';
import { useMeta } from '../lib/meta';

/** 404 : un chantier interrompu, barré de rubalise, avec son panneau qui se balance. */
export default function NotFound() {
  useMeta('Page introuvable · Aplomb', "Cette page n'existe pas.", { noindex: true });
  return (
    <PagePublique>
      <section className="fond-grille relative overflow-hidden">
        <div className="mx-auto grid max-w-page items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div className="relative z-10">
            <p className="mono text-[14px] text-gris-fonce">Erreur 404</p>
            <h1 className="mt-3 text-[48px] leading-none sm:text-[72px]">Cette page n'existe pas.</h1>
            <p className="mt-4 max-w-[38ch] text-[17px] text-gris-fonce">Le chantier s'est arrêté ici. Reprenez depuis l'accueil.</p>
            <Link to="/" className="btn btn-osb mt-8 border-[3px] [border-image:repeating-linear-gradient(-45deg,var(--alerte)_0_8px,#fff_8px_16px)_3]">Retour à l'accueil</Link>
          </div>
          <div className="relative">
            <div className="rounded border border-encre bg-blanc p-4"><PlanAnime mesure={false} etat="moitie" /></div>
            {/* Panneau suspendu par deux chaînes */}
            <div className="panneau-404 absolute -top-6 left-1/2 w-[260px] -translate-x-1/2" aria-hidden="true">
              <svg viewBox="0 0 260 130" className="w-full overflow-visible">
                <path d="M60 0 L70 40 M200 0 L190 40" stroke="var(--gris-fonce)" strokeWidth="2" strokeDasharray="4 3" />
                <rect x="20" y="38" width="220" height="80" rx="4" fill="var(--blanc)" stroke="var(--alerte)" strokeWidth="6" />
                <text x="130" y="72" textAnchor="middle" fontFamily="IBM Plex Sans Condensed" fontWeight="700" fontSize="22" fill="var(--alerte-texte)">CHANTIER INTERDIT</text>
                <text x="130" y="98" textAnchor="middle" fontFamily="IBM Plex Sans Condensed" fontWeight="700" fontSize="22" fill="var(--alerte-texte)">AU PUBLIC</text>
              </svg>
            </div>
          </div>
        </div>
        {/* Rubalise en travers */}
        <div className="rubalise pointer-events-none absolute -left-10 -right-10 bottom-10 h-5 -rotate-[4deg] opacity-90" aria-hidden="true" />
      </section>
    </PagePublique>
  );
}
