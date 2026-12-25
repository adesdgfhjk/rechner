import { defineConfig } from 'vite';
import { resolve } from 'path';
export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC') },
  build: { outDir: 'dist', assetsInlineLimit: 100000000, rollupOptions: { input: { index: resolve(__dirname, 'index.html') } } },
  test: { globals: true },
} as any);
