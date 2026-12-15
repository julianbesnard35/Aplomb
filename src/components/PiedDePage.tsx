import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { CONTACT_EMAIL } from '../config';

export function PiedDePage() {
  const l = 'lien text-[15px]';
  return (
    <footer className="border-t border-encre bg-papier" id="contact">
      <div className="mx-auto grid max-w-page gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[34ch] text-[15px] text-gris-fonce">Le logiciel métier des artisans pour les devis et les factures.</p>
          <p className="mt-6 text-[15px]">Une question sur Aplomb ? <a className={l} href={`mailto:${CONTACT_EMAIL}`}>Écrivez-nous.</a></p>
        </div>
        <nav aria-label="Liens du produit">
          <p className="eyebrow mb-3">Aplomb</p>
          <ul className="space-y-2.5">
            <li><Link className={l} to="/demo">Voir une démo</Link></li>
            <li><Link className={l} to="/connexion">Se connecter</Link></li>
            <li><a className={l} href={`mailto:${CONTACT_EMAIL}`}>Contact</a></li>
          </ul>
        </nav>
        <nav aria-label="Informations légales">
          <p className="eyebrow mb-3">Informations</p>
          <ul className="space-y-2.5">
            <li><Link className={l} to="/mentions-legales">Mentions légales</Link></li>
            <li><Link className={l} to="/cgu">Conditions d'utilisation</Link></li>
            <li><Link className={l} to="/confidentialite">Confidentialité</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-filet">
        <div className="mx-auto flex max-w-page flex-col gap-2 px-5 py-5 text-[13px] text-gris-fonce sm:px-8 md:flex-row md:justify-between">
          <p>Les clients, les prix et les chantiers affichés sont des exemples inventés pour cette démonstration.</p>
          <p className="mono">© {new Date().getFullYear()} Aplomb</p>
        </div>
      </div>
    </footer>
  );
}
