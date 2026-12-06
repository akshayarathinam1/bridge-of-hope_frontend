import { Suspense } from 'react';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/ui/PageHeader';
import DonatePageClient from '@/components/sections/DonatePageClient';
import PageInfo from '@/components/sections/PageInfo';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import { DONATE_CAUSE } from '@/lib/programs';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

/* The canonical has no ?cause=, so the pre-selected versions count as this one page. */
export const metadata = pageMetadata({
  title: 'Donate for Blind Children Online',
  description:
    'Donate for blind children online. Choose a Braille kit, white cane, eye check-up, new dress or starter pack, or enter your own amount. Give today.',
  path: '/donate',
});

export default async function DonatePage({ searchParams }: PageProps<'/donate'>) {
  /* Reading ?cause= here renders the page per request, so the form is in the first HTML (no "Loading…" swap).
     The static export has no server per request, so it skips this and the form reads ?cause= in the browser. */
  const { cause } = process.env.STATIC_EXPORT === '1' ? { cause: undefined } : await searchParams;
  /* A link to another programme, e.g. ?cause=education, keeps a neutral heading. */
  const otherCause = typeof cause === 'string' && Object.values(DONATE_CAUSE).includes(cause);

  return (
    <main className="min-h-screen bg-white">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Donate', path: '/donate' }])} />
      <PageHeader
        title={otherCause ? 'Choose your gift' : 'Donate to help blind children'}
        subtitle={
          otherCause
            ? `Our focus ${CAMPAIGN_PERIOD}: blind children.`
            : 'You are a few steps from helping. Choose an amount, add your details, and pay.'
        }
        breadcrumb="Donate"
      />
      {/* The static export needs a Suspense boundary around useSearchParams. */}
      <Suspense>
        <DonatePageClient />
      </Suspense>
      {/* No closing banner: this page is already the place to give. */}
      <PageInfo page="donate" className="bg-gray-50/70" />
    </main>
  );
}

