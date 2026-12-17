// After `vite build`: put a copy of index.html at every app route, so refreshing a page
// or pressing Back on Render opens the app instead of a "Not Found" page.
// (Works on any static host, no rewrite rule needed.)
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const routes = [
  'login', 'signup', 'verify', 'home', 'payments', 'payments/plan', 'payments/pay',
  'payments/instalments', 'rooms', 'rooms/change', 'rooms/change/status', 'around',
  'reviews', 'support', 'profile', 'notifications', 'admin',
  ...[1, 2, 3, 4, 5, 6].map((n) => `payments/penalty/${n}`),
];

const index = join(dist, 'index.html');
for (const r of routes) {
  mkdirSync(join(dist, r), { recursive: true });
  copyFileSync(index, join(dist, r, 'index.html'));
}
copyFileSync(index, join(dist, '404.html'));
console.log(`SPA fallback: copied index.html to ${routes.length} routes + 404.html`);
