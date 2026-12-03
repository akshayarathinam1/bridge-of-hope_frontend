import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import SectionLabel from '@/components/ui/SectionLabel';
import CtaBanner from '@/components/sections/CtaBanner';
import { CAMPAIGN_PERIOD } from '@/lib/campaign';
import { apiFetch } from '@/lib/api';
import { PROGRAM_REVALIDATE } from '@/lib/programs';
import type { ProgramListItem } from '@/types/api';
import { FiArrowUpRight } from 'react-icons/fi';
import ProgramCards from './_components/ProgramCards';
import { SITE_IMAGES } from '@/lib/images';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Our Programs',
  description:
    'Blind children are our current focus. You can also support education, child and orphan care, elderly care, medical support and social service.',
  path: '/programs',
});

/* Programs come from the dashboard; refresh about once a minute. */
export const revalidate = 60;

/* The blind children campaign has its own page, so it is not a dashboard program. */
const BLIND_PROGRAM: ProgramListItem = {
  slug: 'blind-children',
  name: 'Blind Children',
  tagline: 'New dresses, Braille kits, white canes and eye check-ups.',
  cover_image: SITE_IMAGES.primaryClass,
  icon: 'FiHeart',
  is_active: true,
  display_order: 0,
};

/* ─── Fallback programs ───────────────────────────────────────────────────── */
const FALLBACK_PROGRAMS: ProgramListItem[] = [
  {
    slug: 'education',
    name: 'Education',
    tagline: 'Supporting learning and creating opportunities for a brighter future.',
    cover_image: SITE_IMAGES.educationClassroom,
    icon: 'FiBookOpen',
    is_active: true,
    display_order: 1,
  },
  {
    slug: 'child-orphan-care',
    name: 'Child and Orphan Care',
    tagline: "Promoting children's well-being through care, support, and compassion.",
    cover_image: SITE_IMAGES.orphanageMeal,
    icon: 'FiHome',
    is_active: true,
    display_order: 2,
  },
  {
    slug: 'elderly-care',
    name: 'Elderly Care',
    tagline: 'Helping older adults live with dignity, comfort, and care.',
    cover_image: SITE_IMAGES.elderlyCare,
    icon: 'FiHeart',
    is_active: true,
    display_order: 3,
  },
  {
    slug: 'medical-support',
    name: 'Medical Support',
    tagline: 'Helping people access essential healthcare and medical assistance.',
    cover_image: SITE_IMAGES.medicalCheckup,
    icon: 'FiActivity',
    is_active: true,
    display_order: 4,
  },
  {
    slug: 'social-services',
    name: 'Social Service',
    tagline: 'Extending a helping hand to individuals and communities in need.',
    cover_image: SITE_IMAGES.socialOutreach,
    icon: 'FiUsers',
    is_active: true,
    display_order: 5,
  },
];

export default async function ProgramsPage() {
  /* Fetch programs list */
  let programs: ProgramListItem[] = FALLBACK_PROGRAMS;
  try {
    const data = await apiFetch<ProgramListItem[]>('/content/programs/', {}, PROGRAM_REVALIDATE);
    if (Array.isArray(data) && data.length > 0) programs = data;
  } catch { /* use fallback */ }

  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Programs', path: '/programs' }])} />

      {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
      <PageHeader
        title="Our Programs"
        subtitle={`Our focus ${CAMPAIGN_PERIOD}: blind children, alongside our other programmes.`}
        breadcrumb="Programs"
      />

      {/* ── PROGRAMS SECTION ────────────────────────────────────────────── */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="container-site">

          {/* Section header */}
          <div className="max-w-2xl mx-auto text-center mb-16 sm:mb-20">
            <SectionLabel>Our Programs</SectionLabel>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-brand-black mt-3 mb-5 leading-tight">
              Care for People.{' '}
              <span className="text-brand-orange">Hope for Tomorrow.</span>
            </h2>
            <p className="text-gray-500 text-base sm:text-lg leading-relaxed">
              Blind children are our focus {CAMPAIGN_PERIOD}. You can also support education, elder care, medical care and social service.
            </p>
          </div>

          {/* Client animated card grid */}
          <ProgramCards programs={[BLIND_PROGRAM, ...programs]} />

          {/* CTA */}
          <div className="flex justify-center mt-12">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-brand-red text-white font-bold text-sm shadow-lg hover:bg-brand-red-dark hover:-translate-y-0.5 transition-all duration-200"
            >
              <span>Support a Program</span>
              <FiArrowUpRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ──────────────────────────────────────────────────── */}
      <CtaBanner />
    </main>
  );
}
