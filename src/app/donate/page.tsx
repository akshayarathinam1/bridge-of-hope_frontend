import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/ui/PageHeader';
import DonatePageClient from '@/components/sections/DonatePageClient';
import PageInfo from '@/components/sections/PageInfo';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import { DONATE_CAUSE } from '@/lib/programs';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

/* The canonical has no ?cause=, so the pre-selected versions count as this one page. */
export const metadata = pageMetadata({
  title: 'Donate to Help Blind Children',
  description:
    'Donate online by UPI to help blind children. Choose a Braille kit, white cane or eye check-up, or your own amount, and see where every rupee goes.',
  path: '/donate',
});

export default async function DonatePage({ searchParams }: PageProps<'/donate'>) {
  /* Reading ?cause= here renders the page per request, so the form is in the first HTML (no "Loading…" swap). */
  const { cause } = await searchParams;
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
            : `Donate online for a Braille kit, white cane or eye check-up. Our focus ${CAMPAIGN_PERIOD}: blind children.`
        }
        breadcrumb="Donate"
      />
      <DonatePageClient />
      <PageInfo page="donate" className="bg-gray-50" />
      <CtaBanner />
    </main>
  );
}

