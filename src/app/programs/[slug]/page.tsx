import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiArrowLeft, FiArrowRight, FiCheck } from 'react-icons/fi';
import PageHeader from '@/components/ui/PageHeader';
import SectionLabel from '@/components/ui/SectionLabel';
import Button from '@/components/ui/Button';
import PageInfo from '@/components/sections/PageInfo';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_PROGRAM_EXTRAS,
  FALLBACK_PROGRAM_LINKS,
  PROGRAM_EXTRAS,
  PROGRAM_REVALIDATE,
  fetchProgramList,
  programImage,
} from '@/lib/programs';
import type { Program } from '@/types/api';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, metaDescription, pageMetadata } from '@/lib/seo';
import { PAGE_INFO, type PageInfoKey } from '@/lib/page-info';

/* Every program page reads the dashboard's content and refreshes about once a minute. */
export const revalidate = 60;

async function getProgram(slug: string): Promise<Program | null> {
  try {
    return await apiFetch<Program>(`/content/programs/${slug}/`, {}, PROGRAM_REVALIDATE);
  } catch (err) {
    // The dashboard says the program is unknown or hidden.
    if (err instanceof Error && err.message.startsWith('API error 404')) return null;
    // The API is down or erroring: show the built-in text for the five core programs.
    return FALLBACK_PROGRAM_LINKS.find((p) => p.slug === slug) ?? null;
  }
}

const CONNECTORS = new Set(['and', 'to', 'of', 'a', 'the', 'for', '&']);

/**
 * Splits the tagline so its end can be coloured, like the original pages:
 * "Healthcare Is a Need, Not a Privilege." → after the comma; "… Care and Compassion." → last
 * three words around a connector; otherwise the last two words.
 */
function splitHeadline(text: string): [string, string] {
  const clean = text.trim();
  const comma = clean.lastIndexOf(', ');
  if (comma > 0) return [clean.slice(0, comma + 1), clean.slice(comma + 2)];
  const words = clean.split(/\s+/);
  if (words.length < 3) return ['', clean];
  const take = words.length > 3 && CONNECTORS.has(words[words.length - 2].toLowerCase()) ? 3 : 2;
  return [words.slice(0, -take).join(' '), words.slice(-take).join(' ')];
}

/* ─── Static params (programs added later are rendered on first visit) ─── */
export async function generateStaticParams() {
  const programs = await fetchProgramList();
  return programs.map((p) => ({ slug: p.slug }));
}

/* ─── Metadata ─────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) return { title: 'Programme | Bridge of Hope Foundation' };
  const extras = PROGRAM_EXTRAS[program.slug];
  return pageMetadata({
    title: extras?.heading ?? program.name,
    description: extras?.metaDescription ?? metaDescription(program.description || program.tagline || program.name),
    path: `/programs/${program.slug}`,
  });
}

/* ─── Page ─────────────────────────────────────────────────────────────── */
export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) return notFound();

  const extras = PROGRAM_EXTRAS[program.slug] ?? DEFAULT_PROGRAM_EXTRAS;
  const photo = programImage(program.slug, program.cover_image);
  const { primary, secondary } = extras;
  const [lead, highlight] = splitHeadline(program.tagline || program.name);
  const stats = program.stats ?? [];

  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Programmes', path: '/programs' },
          { name: program.name, path: `/programs/${program.slug}` },
        ])}
      />

      <PageHeader title={extras.pageHeading ?? program.name} subtitle={program.tagline} breadcrumb={program.name} />

      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site">
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 mb-8 sm:mb-10 text-sm font-semibold text-gray-500 hover:text-brand-black transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" aria-hidden="true" />
            All programmes
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div>
              <SectionLabel>Planned: {program.name}</SectionLabel>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black leading-tight mb-5">
                {lead && <>{lead}{' '}</>}
                <span className="text-brand-orange">{highlight}</span>
              </h2>
              {extras.plan && (
                <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-8">{extras.plan}</p>
              )}
              {!extras.plan && program.description && (
                <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-8 whitespace-pre-line">
                  {program.description}
                </p>
              )}

              {extras.focusAreas.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-base font-semibold text-brand-black mb-4">What we plan to focus on</h3>
                  <ul className="space-y-3">
                    {extras.focusAreas.map((label) => (
                      <li key={label} className="flex items-start gap-3 text-base text-gray-600">
                        <FiCheck className="w-5 h-5 mt-0.5 text-brand-orange flex-shrink-0" aria-hidden="true" />
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {stats.length > 0 && (
                <dl className="grid grid-cols-3 gap-4 mb-8 border-y border-gray-200 py-5">
                  {stats.map((stat) => (
                    <div key={stat.id}>
                      <dd className="text-2xl font-semibold text-brand-black">{stat.value}</dd>
                      <dt className="text-sm text-gray-500 leading-snug">{stat.label}</dt>
                    </div>
                  ))}
                </dl>
              )}

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
                <Button href={primary.href} size="lg" className="w-full sm:w-auto">
                  {primary.label}
                </Button>
                {secondary && (
                  <Link
                    href={secondary.href}
                    className="inline-flex items-center gap-2 text-base font-semibold text-brand-black underline-offset-4 hover:underline"
                  >
                    {secondary.label}
                    <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            <div className="relative aspect-[4/3] lg:aspect-[4/5] w-full rounded-xl overflow-hidden bg-gray-100">
              <Image
                src={photo.src}
                alt={photo.alt || program.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Programmes added later in the dashboard have no block. */}
      {Object.hasOwn(PAGE_INFO, program.slug) && <PageInfo page={program.slug as PageInfoKey} />}

      {/* The programme has not started, so the page ends by pointing to the live campaign, not by asking to fund this one. */}
      <section className="py-16 sm:py-24 bg-gray-50/70">
        <div className="container-site max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-semibold text-brand-black tracking-tight leading-tight mb-3">
            {program.name} has not started yet
          </h2>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8">
            Right now we are focused on blind children in Chennai. You can help there today, or read about our other plans.
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
            <Button href="/programs/blind-children" size="lg" className="w-full sm:w-auto">
              Help blind children
            </Button>
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 text-base font-semibold text-brand-black underline-offset-4 hover:underline"
            >
              See all our plans
              <FiArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
