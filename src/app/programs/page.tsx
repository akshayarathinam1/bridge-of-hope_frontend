import PageHeader from '@/components/ui/PageHeader';
import SectionLabel from '@/components/ui/SectionLabel';
import PageInfo from '@/components/sections/PageInfo';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import { apiFetch } from '@/lib/api';
import { FALLBACK_PROGRAM_LINKS, PROGRAM_REVALIDATE } from '@/lib/programs';
import type { ProgramListItem } from '@/types/api';
import ProgramCards from './_components/ProgramCards';
import { SITE_IMAGES } from '@/lib/images';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'NGO Programmes in Chennai',
  description:
    'See our NGO programmes in Chennai. Blind children come first. Elder care, education, orphan care, medical help and social service are our next plans.',
  path: '/programs',
});

/* Programs come from the dashboard; refresh about once a minute. */
export const revalidate = 60;

/* The blind children campaign has its own page, so it is not a dashboard program. */
const BLIND_PROGRAM: ProgramListItem = {
  slug: 'blind-children',
  name: 'Blind Children',
  tagline: 'Braille kits, white canes, eye check-ups and new dresses.',
  cover_image: SITE_IMAGES.primaryClass,
  icon: 'FiHeart',
  is_active: true,
  display_order: 0,
};

export default async function ProgramsPage() {
  /* Fetch programs list */
  let programs: ProgramListItem[] = FALLBACK_PROGRAM_LINKS;
  try {
    const data = await apiFetch<ProgramListItem[]>('/content/programs/', {}, PROGRAM_REVALIDATE);
    if (Array.isArray(data) && data.length > 0) programs = data;
  } catch { /* use fallback */ }

  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Programmes', path: '/programs' }])} />

      {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
      <PageHeader
        title="Our programmes"
        subtitle={`Our focus ${CAMPAIGN_PERIOD}: blind children.`}
        breadcrumb="Programmes"
      />

      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site">
          <div className="max-w-2xl mb-12 sm:mb-16">
            <SectionLabel>Our programmes</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black leading-tight mb-3">
              One thing done properly first
            </h2>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              We would rather do one thing properly than promise six. Blind children come first. The other five are our plans.
            </p>
          </div>

          <ProgramCards programs={[BLIND_PROGRAM, ...programs]} />
        </div>
      </section>

      <PageInfo page="programs" className="bg-gray-50/70" />
      <CtaBanner title="Help us get the first one right." label="Support blind children" />
    </main>
  );
}
