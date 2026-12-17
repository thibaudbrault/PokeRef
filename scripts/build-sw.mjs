// Builds the service worker (src/sw.ts) into public/sw.js, with the list of
// the build's static files to precache. Runs after `next build`.
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { injectManifest } from '@serwist/build';
import { build } from 'esbuild';

const revision = (() => {
  try {
    return execSync(`git rev-parse HEAD`, { encoding: `utf-8` }).trim();
  } catch {
    return randomUUID();
  }
})();

const dir = await mkdtemp(path.join(tmpdir(), `pokeref-sw-`));
const bundled = path.join(dir, `sw.js`);

try {
  await build({
    entryPoints: [`src/sw.ts`],
    outfile: bundled,
    bundle: true,
    format: `iife`,
    target: `es2020`,
    minify: true,
    define: { 'process.env.NODE_ENV': `"production"` },
  });

  const { count, size, warnings } = await injectManifest({
    swSrc: bundled,
    swDest: `public/sw.js`,
    globDirectory: `.next`,
    globPatterns: [`static/**/*.{js,css,woff2}`],
    modifyURLPrefix: { 'static/': `/_next/static/` },
    // Next.js already puts a hash in these file names
    dontCacheBustURLsMatching: /^\/_next\/static\//,
    additionalPrecacheEntries: [{ url: `/_offline`, revision }],
  });

  warnings.forEach((warning) => console.warn(warning));
  console.log(
    `Service worker: ${count} files precached (${(size / 1024).toFixed(0)} KiB)`,
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
