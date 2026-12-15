# Aplomb — site public, démo et maquette de l'app

Projet de démonstration (portfolio). Artisan, clients, prix et documents : **tout est inventé**.
Aucun secret, aucune base de données, aucun envoi : tout l'état vit en mémoire du navigateur.

## Lancer
```bash
npm install
npm run dev          # http://localhost:5173
npm test             # tests du calculateur (2,5 h/sem, 112,5 h/an, ≈ 4 820 €)
npm run build        # dossier dist/ à déployer (URLs propres : /demo, /app/…)
npm run build:single # dist-single/index.html : un seul fichier autonome (routes en #/…)
```

## Déployer (dist/)
Site statique. Toutes les routes doivent renvoyer `index.html` :
`vercel.json` (Vercel) et `public/_redirects` (Netlify) le font déjà.

## Où sont les choses
- `src/data/exemple.ts` : **seule** source des données d'exemple (à remplacer par les vraies données).
- `src/store/store.tsx` : état central en mémoire, actions, « Annuler » des toasts.
- `src/config.ts` : domaine du site et adresse de contact (**à confirmer**).
- `src/lib/calcul.ts` : calcul du calculateur (fonction pure, testée).
- `src/lib/extraction.ts` : lecture de la note **par règles simples** (aucune IA).
- `tailwind.config.js` + `src/index.css` : charte « Contreplaqué » (jetons de couleurs et polices).
- `public/` : favicon, icônes PWA, image de partage, manifest, robots.txt, sitemap.xml.

## Reste à brancher ou à vérifier
1. **Domaine** `aplomb.com` et boîte `contact@aplomb.com` : à vérifier avant publication (canonical, sitemap, robots, JSON-LD, OG les utilisent).
2. **Mentions légales** : l'hébergeur doit être nommé (nom, adresse, téléphone) dès qu'il est choisi ; « sur simple demande » ne suffit pas pour un site publié. Textes de l'Annexe A à faire relire.
3. **Promesse « 2 minutes »** et hypothèses du calculateur (7 h/jour, 45 semaines, 50 %) : non mesurées.
4. **Prompts suivants** : authentification réelle, couche serveur Make + Airtable (secrets côté serveur uniquement), génération du devis, factures.
5. **Hors connexion** : seul le bandeau « Hors connexion » existe ; rien n'est gardé sur l'appareil (pas de service worker).
6. **TVA et numérotation** : volontairement « à confirmer » ; règles à vérifier avant tout usage réel.
