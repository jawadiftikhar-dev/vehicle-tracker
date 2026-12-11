import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

/**
 * GitHub Pages serves static files only. Copying the app shell into each
 * route directory gives real 200 responses for deep links (good for crawlers)
 * instead of relying on the 404 fallback.
 */
const dist = path.resolve('dist');
const shell = path.join(dist, 'index.html');
const routes = [
  'platform',
  'solutions',
  'pricing',
  'docs',
  'about',
  'contact',
  'dashboard',
  'privacy',
  'terms',
];

await copyFile(shell, path.join(dist, '404.html'));

for (const route of routes) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await copyFile(shell, path.join(directory, 'index.html'));
}

console.log(`Created 404.html and ${routes.length} route fallbacks.`);
