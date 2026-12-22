import type { NextConfig } from "next";

/**
 * `www.dishantsharma.dev` resolves and serves 200 without redirecting to the
 * apex, so search engines see two hosts with identical content. The apex is the
 * canonical host, so every request that arrives on `www` is permanently
 * redirected to it.
 *
 * `next.config.ts` is evaluated at build time, so this reads the same default as
 * `src/lib/env.ts` rather than letting the redirect vanish when the variable is
 * not exported into the build.
 */
function wwwRedirect() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dishantsharma.dev';

  let host: string;
  try {
    ({ host } = new URL(siteUrl));
  } catch {
    return [];
  }

  if (host.startsWith('www.')) {
    return [];
  }

  return [
    {
      source: '/:path*',
      has: [{ type: 'host' as const, value: `www.${host}` }],
      destination: `${siteUrl.replace(/\/$/, '')}/:path*`,
      permanent: true,
    },
  ];
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    turbopackUseSystemTlsCerts: true,
    // Building the blog prerenders every post, and each one reads the dev.to
    // API. The SDK throttles per process, so Next's default of `cpus - 1`
    // workers each get their own budget and collectively blow past dev.to's
    // account-wide limit, failing the build with 429s. One worker keeps the
    // throttle honest.
    cpus: 1,
  },
  async redirects() {
    return [
      // The same article was published twice. Send the copy to the one we keep.
      {
        source: '/blog/claude-opus-47-is-good-here-is-what-actually-changed-i4o',
        destination: '/blog/claude-opus-47-the-update-that-changes-how-you-work-4glc',
        permanent: true,
      },
      ...wwwRedirect(),
    ];
  },
  async headers() {
    // Pictures, 3D models and sounds in /public. Their names do not change when the file does, so
    // browsers keep them for a day, then use the old copy while they fetch the new one.
    const assetCache = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];

    return [
      { source: '/models/:path*', headers: assetCache },
      { source: '/images/:path*', headers: assetCache },
      { source: '/:file(.+\\.mp3)', headers: assetCache },
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media2.dev.to',
      },
      {
        protocol: 'https',
        hostname: 'cloudmate-test.s3.us-east-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;
