import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // English at /, French at /fr. The browser language picks the version
  // displayed on the first visit to /.
  i18n: {
    locales: [`en`, `fr`],
    defaultLocale: `en`,
  },
  images: {
    // Served as they are: the sprites are small PNG files already, and the
    // image optimization of the hosts is billed past a few thousand images a
    // month (Cloudflare Images)
    unoptimized: true,
    remotePatterns: [
      new URL(`https://raw.githubusercontent.com/**`),
      new URL(`https://images.pokemontcg.io/**`),
    ],
  },
};

export default nextConfig;
