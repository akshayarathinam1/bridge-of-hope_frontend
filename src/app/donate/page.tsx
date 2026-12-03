import { Suspense } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import DonatePageClient from '@/components/sections/DonatePageClient';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import { pageMetadata } from '@/lib/seo';

/* The canonical has no ?cause=, so the pre-selected versions count as this one page. */
export const metadata = pageMetadata({
  title: 'Donate to Help Blind Children',
  description:
    'Choose your gift: help give a blind child a white cane, a Braille kit and an eye check-up, and see where every rupee goes.',
  path: '/donate',
});

export default function DonatePage() {
  return (
    <main className="min-h-screen bg-white">
      <PageHeader
        title="Choose your gift"
        subtitle={`Our focus ${CAMPAIGN_PERIOD}: blind children.`}
        breadcrumb="Donate"
      />
      <Suspense fallback={<div className="py-20 text-center text-gray-400 text-sm">Loading…</div>}>
        <DonatePageClient />
      </Suspense>
      <CtaBanner />
    </main>
  );
}

