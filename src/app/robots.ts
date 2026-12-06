import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

/* Same output on every request; the static export needs this spelled out. */
export const dynamic = 'force-static';

/* /donate/thank-you is not blocked here: search engines must be able to read its noindex tag. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
