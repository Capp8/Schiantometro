import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import pkg from './package.json' with { type: 'json' };

// GitHub Pages non permette di impostare header HTTP, quindi la policy va in un <meta>.
const CLARITY = 'https://*.clarity.ms https://c.bing.com';
const CSP = [
  "default-src 'none'",
  "script-src 'self' https://www.clarity.ms https://scripts.clarity.ms",
  "style-src 'self'",
  "font-src 'self'",
  `img-src 'self' data: ${CLARITY}`,
  `connect-src 'self' https://overpass-api.de ${CLARITY}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

/** Solo in build: in sviluppo Vite ha bisogno di script inline. */
function csp(): Plugin {
  return {
    name: 'schiantometro-csp',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  };
}

/** Scrive in sw.js l'elenco dei file da tenere offline e una versione che cambia a ogni build. */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'schiantometro-sw',
    apply: 'build',
    configResolved: (config) => {
      outDir = config.build.outDir;
    },
    closeBundle: () => {
      const files = (readdirSync(outDir, { recursive: true, withFileTypes: true }) ?? [])
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name).slice(outDir.length + 1).replaceAll('\\', '/'))
        .filter((f) => f !== 'sw.js' && !/^og-/.test(f))
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)));
      const path = join(outDir, 'sw.js');
      const source = readFileSync(path, 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('[/* __PRECACHE__ */]', JSON.stringify(['./', ...files.filter((f) => f !== 'index.html')]));
      writeFileSync(path, source);
    },
  };
}

export default defineConfig({
  base: '/Schiantometro/',
  plugins: [react(), tailwindcss(), csp(), serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
});
