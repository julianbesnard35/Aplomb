/** Charte « Contreplaqué » : toutes les couleurs et polices passent par ces jetons. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        papier: 'var(--papier)',
        encre: 'var(--encre)',
        osb: { DEFAULT: 'var(--osb)', clair: 'var(--osb-clair)' },
        alerte: { DEFAULT: 'var(--alerte)', fond: 'var(--alerte-fond)' },
        gris: { DEFAULT: 'var(--gris)', fonce: 'var(--gris-fonce)' },
        filet: 'var(--filet)',
        pale: 'var(--pale)',
        grille: 'var(--grille)',
        bois: 'var(--bois)',
        blanc: 'var(--blanc)',
      },
      fontFamily: {
        titre: ['"IBM Plex Sans Condensed"', 'Arial Narrow', 'sans-serif'],
        texte: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { DEFAULT: '2px', sm: '2px', md: '2px', lg: '2px' },
      borderWidth: { DEFAULT: '1.5px', 3: '3px' },
      maxWidth: { page: '1200px', doc: '720px' },
      transitionTimingFunction: { trace: 'cubic-bezier(.6,0,.3,1)', sortie: 'cubic-bezier(0.16,1,0.3,1)' },
    },
  },
  plugins: [],
};
