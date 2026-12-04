import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build --mode artifact` genera un único index.html (para publicarlo en Claude).
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  base: './',
  build: mode === 'artifact' ? { outDir: 'dist-artifact', emptyOutDir: true } : {},
  test: { environment: 'node' },
}) as any);
