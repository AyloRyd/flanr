import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// The monorepo keeps one .env at its root, which the API reads too. Next.js only looks in
// apps/web, so the root file is loaded here. Variables that are already set win.
const rootEnv = resolve(import.meta.dirname, '../../.env');
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// Where the web server reaches the API; see lib/api.ts.
const apiUrl = process.env.API_URL ?? 'http://localhost:8787';

const nextConfig: NextConfig = {
  // Hosts besides localhost that may open the dev server, such as a phone on the same network.
  // Next.js blocks the scripts of the dev server for other hosts.
  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS?.split(',').filter(Boolean) ?? [],
  // The Next.js badge in the corner of the dev server covers the map controls on phones.
  devIndicators: false,
  // Workspace packages ship TypeScript sources, so Next.js compiles them.
  transpilePackages: ['@flanr/shared'],
  // The map loads the city tiles of the API from the site's own origin (FR-MAP-003), so the
  // browser needs neither the address of the API nor CORS for them. The address is read when
  // the app is built.
  async rewrites() {
    return [{ source: '/tiles/cities/:path*', destination: `${apiUrl}/tiles/cities/:path*` }];
  },
  images: {
    // Avatars are the pictures of the users' Clerk accounts (FR-PROF-002).
    remotePatterns: [{ protocol: 'https', hostname: 'img.clerk.com' }],
  },
};

// Reads the messages from i18n/request.ts (NFR-L10N-002).
export default createNextIntlPlugin('./i18n/request.ts')(nextConfig);
