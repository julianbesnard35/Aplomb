import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { PlanAnime } from '../components/PlanAnime';
import { Dialogue } from '../components/Dialogue';
import { LienEvitement } from '../components/PagePublique';
import { useMeta } from '../lib/meta';

export default function Connexion() {
  useMeta('Se connecter · Aplomb', 'Connexion à l’espace de démonstration Aplomb.', { noindex: true, chemin: '/connexion' });
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [essai, setEssai] = useState(false);
  const [oubli, setOubli] = useState(false);
  const errEmail = email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Adresse e-mail invalide (ex. nom@exemple.fr).' : '';

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-hidden lg:flex-row-reverse">
      <LienEvitement />
      {/* Panneau OSB : à droite sur ordinateur, bandeau au-dessus sur mobile */}
      <aside className="sur-osb planche-osb flex items-center gap-4 border-b border-encre px-5 py-5 lg:w-[46%] lg:flex-col lg:justify-center lg:gap-10 lg:border-b-0 lg:border-l lg:px-14">
        <p className="flex-1 font-titre text-[24px] leading-[1.05] sm:text-[30px] lg:flex-none lg:self-start lg:text-[48px]">Vos chantiers, vos devis, vos factures : au même endroit.</p>
        <div className="w-[38%] max-w-[180px] shrink-0 lg:w-full lg:max-w-[560px]"><PlanAnime mesure={false} /></div>
      </aside>

      <main id="contenu" tabIndex={-1} className="flex flex-1 flex-col px-5 py-6 outline-none sm:px-10 lg:px-16">
        <Link to="/" aria-label="Aplomb, accueil" className="self-start"><Logo /></Link>
        <div className="mx-auto my-auto w-full max-w-[400px] py-10">
          <h1 className="text-[40px] sm:text-[48px]">Se connecter</h1>
          <form className="mt-8 space-y-5" noValidate onSubmit={(e) => { e.preventDefault(); setEssai(true); if (!errEmail) nav('/app/chantiers'); }}>
            <div>
              <label htmlFor="cx-email" className="etiquette">E-mail</label>
              <input id="cx-email" type="email" inputMode="email" autoComplete="email" className="champ" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@exemple.fr" aria-invalid={essai && !!errEmail} aria-describedby="cx-email-err" />
              {essai && errEmail && <p id="cx-email-err" className="erreur-champ">{errEmail}</p>}
            </div>
            <div>
              <div className="flex items-end justify-between">
                <label htmlFor="cx-mdp" className="etiquette">Mot de passe</label>
                <button type="button" className="mb-1.5 text-[14px] underline underline-offset-4" onClick={() => setOubli(true)}>Mot de passe oublié ?</button>
              </div>
              {/* Démonstration : on décourage l'enregistrement d'un vrai mot de passe. */}
              <input id="cx-mdp" type="password" autoComplete="off" className="champ" />
            </div>
            <button type="submit" className="btn btn-osb w-full">Se connecter</button>
          </form>
          <p className="mt-6 text-[15px]">Pas encore de compte ? <Link to="/demo" className="lien font-semibold">Voir une démo</Link></p>
          <p className="mt-8 rounded border border-filet bg-blanc px-3 py-2 text-[13px] text-gris-fonce">
            Compte de démonstration
          </p>
        </div>
      </main>

      <Dialogue ouvert={oubli} onFermer={() => setOubli(false)} titre="Mot de passe oublié ?"
        pied={<button className="btn btn-osb" onClick={() => { setOubli(false); nav('/app/chantiers'); }}>Entrer dans la démonstration</button>}>
        <p className="text-[15px]">Ceci est un compte de démonstration : aucun mot de passe n'existe. Vous pouvez entrer directement dans l'espace d'exemple.</p>
      </Dialogue>
    </div>
  );
}
