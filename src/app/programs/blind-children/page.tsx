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
    'Help blind children in Chennai with a Braille kit, white cane, eye check-up or new dress. Pick one gift. Our December campaign ends on 31 December 2026.',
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
      <section className="pt-14 sm:pt-20 bg-white">
        <div className="container-site max-w-3xl space-y-4 text-base sm:text-lg text-gray-700 leading-relaxed">
          <p>Imagine opening a school book and finding every page blank. For a child who cannot see print, an ordinary book can feel like that. Braille changes it. The page is still there, and now the child can read it by touch.</p>
          <p>Blind children have the same curiosity and dreams as any child. What can be missing is the right tool. That is the part you can help with.</p>
        </div>
      </section>
      <Fundraisers />
      <PageInfo page="blind-children" />
      <PageInfo page="blind-steps" className="bg-white" />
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
      <CtaBanner title="One cane. One kit. One child." text="Choose what you would like to help with today. The campaign ends on 31 December 2026." label="Help a child now" />
    </main>
  );
}
