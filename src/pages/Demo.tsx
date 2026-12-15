import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PagePublique } from '../components/PagePublique';
import { FenetreApp } from '../components/FenetreApp';
import { useMeta } from '../lib/meta';

const ETAPES = [
  ['Confirmez les deux prix', 'Cliquez sur « à confirmer » (dépose, durée), tapez un prix, puis Entrée.'],
  ['Complétez les rubriques', 'Ajoutez Fournitures et Déplacement, puis confirmez leur prix.'],
  ['Générez le devis', 'Le bouton se débloque. Téléchargez ensuite le PDF ou envoyez-le par e-mail.'],
];

function Guide({ n }: { n: number }) {
  return (
    <ol className="mx-auto mb-4 grid max-w-page gap-2 sm:grid-cols-3" aria-label="Démo guidée">
      {ETAPES.map(([t, d], i) => {
        const fait = n > i, actuel = n === i;
        return (
          <li key={t} aria-current={actuel ? 'step' : undefined}
            className={`rounded border px-4 py-3 transition-colors duration-300 ${fait ? 'border-encre bg-encre text-papier' : actuel ? 'border-encre bg-osb' : 'border-filet bg-blanc text-gris-fonce'}`}>
            <p className="flex items-center gap-2 font-semibold">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[13px] ${fait ? 'border-osb bg-osb text-encre' : 'border-current'}`} aria-hidden="true">{fait ? '✓' : i + 1}</span>
              {t}{fait && <span className="sr-only"> (fait)</span>}
            </p>
            {actuel && <p className="mt-1 text-[14px]">{d}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export default function Demo() {
  const [n, setN] = useState(0);
  useMeta('Voir une démo · Aplomb : la note devient une fiche chantier', "Aplomb au travail, sur un cas de salle de bain : la note est collée, Aplomb prépare la fiche et signale ce qui manque.", { chemin: '/demo' });
  return (
    <PagePublique>
      <section className="fond-grille border-b border-filet">
        <div className="mx-auto max-w-[1376px] px-4 pb-14 pt-10 sm:px-8 lg:pb-20 lg:pt-16">
          <div className="mx-auto max-w-page">
            <h1 className="max-w-[18ch] text-[44px] leading-[0.98] tracking-[-0.03em] sm:text-[64px]">Aplomb au travail, sur un cas de salle de bain.</h1>
            <p className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-gris-fonce">
              Voici l'écran que vous utiliserez sur vos chantiers : la note est collée, Aplomb prépare la fiche. Les clients et les prix sont des exemples inventés.
            </p>
          </div>
          <figure className="mt-10">
            <Guide n={n} />
            {n === 3 && <p className="mx-auto mb-4 max-w-page font-semibold" role="status">Bravo : le devis est prêt. C'est tout le circuit, en quelques clics.</p>}
            <FenetreApp onEtapes={setN} />
            <figcaption className="mx-auto mt-4 flex max-w-page items-start gap-2 text-[15px] text-gris-fonce">
              <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-alerte" aria-hidden="true" />
              <span>Aplomb a lu la note, rangé les lignes et signalé ce qui manque. Rien ne part sans votre validation.</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="sur-osb planche-osb border-b border-encre">
        <div className="mx-auto flex max-w-page flex-col items-start gap-6 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-[36px] leading-none sm:text-[48px]">Envie de l'essayer sur vos chantiers ?</h2>
          <Link to="/connexion" className="btn btn-encre">Se connecter</Link>
        </div>
      </section>
    </PagePublique>
  );
}
