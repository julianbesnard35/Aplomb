import { useEffect, useRef, useState } from 'react';

/** Dictée vocale via la reconnaissance vocale du navigateur (Chrome, Edge, Safari). */
type Reco = {
  lang: string; continuous: boolean; interimResults: boolean;
  start: () => void; stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
const Ctor = typeof window !== 'undefined'
  ? ((window as unknown as { SpeechRecognition?: new () => Reco; webkitSpeechRecognition?: new () => Reco }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: new () => Reco }).webkitSpeechRecognition)
  : undefined;

export const dicteeDisponible = !!Ctor;

/** onFinal reçoit chaque phrase terminée ; « provisoire » montre ce qui est en cours d'écoute. */
export function useDictee(onFinal: (texte: string) => void) {
  const [ecoute, setEcoute] = useState(false);
  const [provisoire, setProvisoire] = useState('');
  const [erreur, setErreur] = useState('');
  const reco = useRef<Reco | null>(null);
  const cb = useRef(onFinal); cb.current = onFinal;

  useEffect(() => () => reco.current?.stop(), []);

  const demarrer = () => {
    if (!Ctor) return;
    setErreur('');
    const r = new Ctor();
    r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      let prov = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) cb.current(res[0].transcript.trim());
        else prov += res[0].transcript;
      }
      setProvisoire(prov);
    };
    r.onerror = (e) => {
      setErreur(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Micro refusé : autorisez-le dans les réglages du navigateur, puis réessayez.'
        : e.error === 'no-speech' ? 'Aucune voix détectée. Rapprochez le téléphone et réessayez.'
          : 'La dictée s’est interrompue. Réessayez.');
    };
    r.onend = () => { setEcoute(false); setProvisoire(''); };
    reco.current = r;
    try { r.start(); setEcoute(true); } catch { setErreur('La dictée n’a pas pu démarrer. Réessayez.'); }
  };
  const arreter = () => reco.current?.stop();
  return { ecoute, provisoire, erreur, demarrer, arreter };
}
