import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import Fundraisers from '@/components/sections/Fundraisers';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';

export const metadata: Metadata = {
  title: 'Blind Children | Bridge of Hope Foundation',
  description: 'New dresses, Braille kits, white canes and eye check-ups for blind children.',
};

/* Totals and end dates come from the dashboard's campaigns. */
export const revalidate = 60;

export default function BlindChildrenPage() {
  return (
    <main className="min-h-screen bg-white text-brand-black">
      <PageHeader
        title="Blind Children"
        subtitle={`Our focus ${CAMPAIGN_PERIOD}: blind children.`}
        breadcrumb="Blind Children"
      />
      <Fundraisers />
      <CtaBanner />
    </main>
  );
}
