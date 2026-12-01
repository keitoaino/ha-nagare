import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/nagare-card.ts',
      formats: ['es'],
      fileName: () => 'nagare-card.js',
    },
    outDir: '../custom_components/nagare/frontend',
    emptyOutDir: true,
    target: 'es2021',
    sourcemap: false,
  },
});
