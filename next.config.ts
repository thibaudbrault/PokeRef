import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      new URL(`https://raw.githubusercontent.com/**`),
      new URL(`https://images.pokemontcg.io/**`),
    ],
  },
};

export default nextConfig;
