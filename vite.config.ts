import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single" : un seul fichier HTML autonome (aperçu partageable). Sinon : build classique à déployer.
export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'single' ? { assetsInlineLimit: 100_000_000 } : {},
}));
