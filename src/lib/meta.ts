import { useEffect } from 'react';
import { SITE_URL } from '../config';

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = value;
}

/** Titre, description, robots et canonical propres à chaque page. */
export function useMeta(titre: string, description: string, opts: { noindex?: boolean; chemin?: string } = {}) {
  useEffect(() => {
    document.title = titre;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', opts.noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', titre);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', titre);
    setMeta('name', 'twitter:description', description);
    const url = SITE_URL + (opts.chemin ?? '/');
    setMeta('property', 'og:url', url);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = url;
  }, [titre, description, opts.noindex, opts.chemin]);
}
