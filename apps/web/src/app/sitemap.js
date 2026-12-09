export const dynamic = 'force-static';

export default function sitemap() {
  const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
  const now = new Date();
  return [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/order`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/tracking`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];
}
