import { defineConfig } from 'vite';
import { resolve } from 'path';
export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 100000000, rollupOptions: { input: { index: resolve(__dirname, 'index.html') } } },
  test: { globals: true },
} as any);
