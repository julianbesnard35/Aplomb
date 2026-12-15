import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Coque, Vide } from './coque';
import Chantiers from './Chantiers';
import FicheChantier from './FicheChantier';
import Capture from './Capture';
import Clients from './Clients';
import Reglages from './Reglages';
import { ApercuDevis, ApercuFacture, ListeDevis, ListeFactures } from './Documents';

const AVEC_FAB = ['/app/chantiers', '/app/clients', '/app/devis', '/app/factures'];

/** Routes de l'espace artisan. Réutilisées telles quelles dans la fenêtre de /demo. */
export function RoutesApp() {
  const { pathname } = useLocation();
  return (
    <Coque fab={AVEC_FAB.includes(pathname)}>
      <Routes>
        <Route index element={<Navigate to="/app/chantiers" replace />} />
        <Route path="chantiers" element={<Chantiers />} />
        <Route path="chantiers/:id" element={<FicheChantier />} />
        <Route path="capture" element={<Capture />} />
        <Route path="clients" element={<Clients />} />
        <Route path="devis" element={<ListeDevis />} />
        <Route path="devis/:id" element={<ApercuDevis />} />
        <Route path="factures" element={<ListeFactures />} />
        <Route path="factures/:id" element={<ApercuFacture />} />
        <Route path="reglages" element={<Reglages />} />
        <Route path="*" element={<div className="px-4 py-8 lg:px-8"><Vide texte="Cet écran n'existe pas." action={<Link className="btn btn-osb" to="/app/chantiers">Retour aux chantiers</Link>} /></div>} />
      </Routes>
    </Coque>
  );
}
