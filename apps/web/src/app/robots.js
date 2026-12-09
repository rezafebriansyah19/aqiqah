export const dynamic = 'force-static';

export default function robots() {
  const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/payment/'] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
