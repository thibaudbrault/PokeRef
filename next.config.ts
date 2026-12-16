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
    remotePatterns: [
      new URL(`https://raw.githubusercontent.com/**`),
      new URL(`https://images.pokemontcg.io/**`),
    ],
  },
};

export default nextConfig;
