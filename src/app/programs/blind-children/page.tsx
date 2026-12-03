import PageHeader from '@/components/ui/PageHeader';
import Fundraisers from '@/components/sections/Fundraisers';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Support Blind Children',
  description:
    'Help blind children with new dresses, Braille kits, white canes and eye check-ups. Choose a fundraiser and see where every rupee goes.',
  path: '/programs/blind-children',
});

/* Totals and end dates come from the dashboard's campaigns. */
export const revalidate = 60;

export default function BlindChildrenPage() {
  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Programs', path: '/programs' },
          { name: 'Blind Children', path: '/programs/blind-children' },
        ])}
      />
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
