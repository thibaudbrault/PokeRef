/// <reference lib="webworker" />
import {
  CacheFirst,
  ExpirationPlugin,
  NetworkFirst,
  Serwist,
  StaleWhileRevalidate,
  type PrecacheEntry,
  type RuntimeCaching,
  type SerwistGlobalConfig,
} from 'serwist';

// Service worker, bundled into public/sw.js by scripts/build-sw.mjs

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const DAY = 24 * 60 * 60;

const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
    handler: new CacheFirst({
      cacheName: `google-fonts`,
      plugins: [
        new ExpirationPlugin({ maxEntries: 8, maxAgeSeconds: 365 * DAY }),
      ],
    }),
  },
  {
    // Sprites, type icons and optimized images
    matcher: ({ request, url }) =>
      request.destination === `image` ||
      url.pathname.startsWith(`/_next/image`),
    handler: new CacheFirst({
      cacheName: `images`,
      plugins: [
        new ExpirationPlugin({ maxEntries: 1000, maxAgeSeconds: 30 * DAY }),
      ],
    }),
  },
  {
    // PokéRef's API routes, its static data files (/data/competitive) and the
    // data of the pages (client-side navigation)
    matcher: ({ url, sameOrigin }) =>
      sameOrigin &&
      (url.pathname.startsWith(`/api/`) ||
        url.pathname.startsWith(`/data/`) ||
        url.pathname.startsWith(`/_next/data/`)),
    handler: new StaleWhileRevalidate({
      cacheName: `data`,
      plugins: [
        new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 7 * DAY }),
      ],
    }),
  },
  {
    matcher: /^https:\/\/pokeapi\.co\/api\/.*/i,
    handler: new StaleWhileRevalidate({
      cacheName: `pokeapi`,
      plugins: [
        new ExpirationPlugin({ maxEntries: 500, maxAgeSeconds: 7 * DAY }),
      ],
    }),
  },
  {
    matcher: ({ request, sameOrigin }) =>
      sameOrigin && request.mode === `navigate`,
    handler: new NetworkFirst({
      cacheName: `pages`,
      networkTimeoutSeconds: 5,
      plugins: [
        new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 7 * DAY }),
      ],
    }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: `/_offline`,
        matcher({ request }) {
          return request.destination === `document`;
        },
      },
    ],
  },
});

serwist.addEventListeners();
