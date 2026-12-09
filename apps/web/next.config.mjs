import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.js');
const apiInternalUrl = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
const isGithubPages = process.env.GITHUB_PAGES === 'true';
const basePath = isGithubPages ? (process.env.NEXT_PUBLIC_BASE_PATH || '/aqiqah') : '';

const config = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: true,
  },
  ...(isGithubPages
    ? {
        output: 'export',
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
      }
    : {
        async rewrites() {
          return [
            { source: '/api/v1/:path*', destination: `${apiInternalUrl}/api/v1/:path*` },
            { source: '/uploads/:path*', destination: `${apiInternalUrl}/uploads/:path*` },
          ];
        },
      }),
};

export default withNextIntl(config);
