/**
 * Page titles, descriptions, canonical addresses, share previews and structured data.
 * Like src/lib/campaign.ts: only facts that are true and already shown on the site.
 */
import type { Metadata } from 'next';
import { TRUST } from '@/lib/campaign';

export const SITE_URL = 'https://bhfoundations.com';
export const SITE_NAME = 'Bridge of Hope Foundation';

const SHARE_IMAGE = {
  url: '/assets/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Bridge of Hope Foundation',
};

interface PageSeo {
  /** Without the site name, which is added after it. */
  title: string;
  description: string;
  /** Address without query string, e.g. "/donate". */
  path: string;
  /** Use the title exactly as written (home page). */
  absoluteTitle?: boolean;
}

/**
 * Metadata for one page. Every page needs its own canonical, so this is never set in the root
 * layout, where all pages would inherit it.
 */
export function pageMetadata({ title, description, path, absoluteTitle }: PageSeo): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_IN',
      url: path,
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@bridgeofhope_',
      title: fullTitle,
      description,
      images: [SHARE_IMAGE],
    },
  };
}

/** Shortens dashboard text to a search-result length, ending on a whole word. */
export function metaDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.\s]+$/, '')}…`;
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Contact details match the Contact page and footer. */
export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'NGO',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      alternateName: 'Bridge of Hope',
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/assets/bh-logo.png`,
      image: `${SITE_URL}${SHARE_IMAGE.url}`,
      email: 'info@bhfoundations.com',
      telephone: '+919884935959',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'No 58/113, 1st Floor, East Madha Church Street, Royapuram',
        addressLocality: 'Chennai',
        addressRegion: 'Tamil Nadu',
        postalCode: '600013',
        addressCountry: 'IN',
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61595950105175',
        'https://x.com/bridgeofhope_',
        'https://www.instagram.com/bridge.ofhope.foundation/',
      ],
      // Added once confirmed in src/lib/campaign.ts.
      ...(TRUST.regNo && { identifier: TRUST.regNo }),
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: 'Bridge of Hope',
      inLanguage: 'en',
      publisher: { '@id': ORGANIZATION_ID },
    },
  ],
};

/** Breadcrumb trail: Home is added first; give the rest in order. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
