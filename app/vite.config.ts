import { defineConfig } from 'vite';
import { resolve } from 'path';
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: { demo: resolve(__dirname, 'demo.html') } } },
  test: { globals: true },
} as any);
