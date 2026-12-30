import { defineConfig } from 'vite';
import { resolve } from 'path';
import { createHash } from 'crypto';
import { readdirSync, readFileSync } from 'fs';

/** Offline-Speicher: setzt in die Vorlage sw.js Version (Prüfsumme aller Dateien) und Dateiliste ein */
function offline() {
  return {
    name: 'offline', apply: 'build', enforce: 'post',
    generateBundle(this: any, _o: unknown, bundle: Record<string, any>) {
      const hash = createHash('sha256');
      const pub = resolve(__dirname, 'public'), pubFiles = readdirSync(pub).sort(), tpl = readFileSync(resolve(__dirname, 'sw.js'), 'utf8');
      const built = Object.keys(bundle).sort();
      for (const f of built) hash.update(f).update(bundle[f].type === 'chunk' ? bundle[f].code : bundle[f].source);
      for (const f of pubFiles) hash.update(f).update(readFileSync(resolve(pub, f)));
      hash.update(tpl);
      const entry = built.find(f => bundle[f].type === 'chunk' && bundle[f].isEntry);
      if (!entry || !built.includes('index.html')) this.error('sw.js: Startseite oder Programmdatei nicht gefunden');
      const files = ['./', ...built.filter(f => f !== 'index.html'), ...pubFiles];
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: tpl.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files)).replace('__ENTRY__', entry!) });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offline()],
  define: { __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC') },
  build: { outDir: 'dist', assetsInlineLimit: 100000000, rollupOptions: { input: { index: resolve(__dirname, 'index.html') } } },
  test: { globals: true },
} as any);
