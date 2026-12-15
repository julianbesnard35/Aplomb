import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Accueil from './pages/Accueil';
import Demo from './pages/Demo';
import Connexion from './pages/Connexion';
import { MentionsLegales, CGU, Confidentialite } from './pages/Legal';
import NotFound from './pages/NotFound';
import { RoutesApp } from './pages/app/RoutesApp';
import { StoreProvider } from './store/store';
import { ToastProvider } from './store/toast';
import { IntroTube } from './components/IntroTube';
import { OutilCurseur } from './components/OutilCurseur';

/** Remonte en haut à chaque changement de page (sauf ancres). */
function HautDePage() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <HautDePage />
        <OutilCurseur />
        <IntroTube>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/app/*" element={<RoutesApp />} />
          <Route path="/app" element={<Navigate to="/app/chantiers" replace />} />
          <Route path="/mentions-legales" element={<MentionsLegales />} />
          <Route path="/cgu" element={<CGU />} />
          <Route path="/confidentialite" element={<Confidentialite />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </IntroTube>
      </StoreProvider>
    </ToastProvider>
  );
}
