import PageHeader from '@/components/ui/PageHeader';
import Fundraisers from '@/components/sections/Fundraisers';
import PageInfo from '@/components/sections/PageInfo';
import CtaBanner from '@/components/sections/CtaBanner';
import SectionHeading from '@/components/ui/SectionHeading';
import { BLIND_FAQS, CAMPAIGN_PERIOD } from '@/lib/campaign';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Help Blind Children in Chennai',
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
          { name: 'Programmes', path: '/programs' },
          { name: 'Blind Children', path: '/programs/blind-children' },
        ])}
      />
      <PageHeader
        title="Help blind children in Chennai"
        subtitle={`Donate to blind children: a new dress, Braille kit, white cane or eye check-up. Our focus ${CAMPAIGN_PERIOD}: visually impaired children.`}
        breadcrumb="Blind Children"
      />
      <Fundraisers />
      <PageInfo page="blind-children" />
      {/* Plain text, not an accordion, so every answer is in the page for search engines. */}
      <section className="py-14 sm:py-20 bg-gray-50 border-t border-gray-100">
        <div className="container-site">
          <SectionHeading title="Questions about helping blind children" />
          <dl className="max-w-3xl mx-auto mt-8 space-y-4">
            {BLIND_FAQS.map((faq) => (
              <div key={faq.question} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
                <dt className="text-base sm:text-lg font-bold text-brand-black">{faq.question}</dt>
                <dd className="mt-2 text-sm sm:text-base text-gray-600 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <CtaBanner />
    </main>
  );
}
