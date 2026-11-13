import type { MetadataRoute } from 'next';
import { getSiteUrl } from './lib/structured-data';

// Keep crawlers out of API routes, search results, blog previews and the post-payment page.
// Blocking the whole staging site is done at nginx (X-Robots-Tag), not here, so this file
// can stay unchanged at go-live.
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/*/search', '/*/blog/preview/', '/*/gift-voucher/success'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
