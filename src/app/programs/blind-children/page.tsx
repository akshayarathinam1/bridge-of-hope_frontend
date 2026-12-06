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
      <section className="pt-16 sm:pt-24 bg-white">
        <div className="container-site max-w-3xl space-y-4 text-base sm:text-lg text-gray-700 leading-relaxed">
          <p>Imagine opening a school book and finding every page blank. For a child who cannot see print, an ordinary book can feel like that. Braille changes it. The page is still there, and now the child can read it by touch.</p>
          <p>Blind children have the same curiosity and dreams as any child. What can be missing is the right tool. That is the part you can help with.</p>
        </div>
      </section>
      <Fundraisers />
      {/* The gift cards above already say what each gift is, so only the steps follow. */}
      <PageInfo page="blind-steps" className="bg-gray-50/70" />
      {/* Plain text, not an accordion, so every answer is in the page for search engines. */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site">
          <SectionHeading title="Questions about helping blind children" />
          <dl className="max-w-3xl mx-auto mt-8 sm:mt-12 border-t border-gray-200">
            {BLIND_FAQS.map((faq) => (
              <div key={faq.question} className="py-5 sm:py-6 border-b border-gray-200">
                <dt className="text-base sm:text-lg font-semibold text-brand-black">{faq.question}</dt>
                <dd className="mt-1.5 text-sm sm:text-base text-gray-600 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <CtaBanner title="One cane. One kit. One child." text="Choose what you would like to help with today." label="Help a child now" />
    </main>
  );
}
