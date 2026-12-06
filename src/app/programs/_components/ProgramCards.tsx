import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import { PROGRAM_EXTRAS, programImage } from '@/lib/programs';
import type { ProgramListItem } from '@/types/api';

/** One programme: photo, name and one line. The whole card is the link; no tags or buttons. */
function ProgramCard({ prog, cta }: { prog: ProgramListItem; cta: string }) {
  const image = programImage(prog.slug, prog.cover_image);
  return (
    <Link href={`/programs/${prog.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 mb-4">
        <Image
          src={image.src}
          alt={image.alt || prog.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <h3 className="text-lg sm:text-xl font-semibold text-brand-black leading-snug mb-1.5">{prog.name}</h3>
      <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-3">
        {PROGRAM_EXTRAS[prog.slug]?.summary ?? prog.tagline}
      </p>
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-black group-hover:underline underline-offset-4">
        {cta}
        <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

const BLIND_GIFTS = ['Braille kits for reading by touch', 'White canes for walking with confidence', 'Eye check-ups', 'New dresses for December'];

/**
 * The programme running now, shown large: a full-height photo beside a navy panel with what the gifts are,
 * one orange button and a link to the campaign page.
 */
function FeaturedProgram({ prog }: { prog: ProgramListItem }) {
  const image = programImage(prog.slug, prog.cover_image);
  return (
    <article
      className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-2xl bg-[#222A59] text-white"
      style={{ boxShadow: "0 24px 60px -20px rgba(34,42,89,0.45)" }}
    >
      <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[480px]">
        <Image
          src={image.src}
          alt={image.alt || prog.name}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-black">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Starting now
        </span>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
        <p className="text-sm font-semibold text-brand-orange mb-3">Our first programme · Chennai</p>
        <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">{prog.name}</h3>
        <p className="text-base sm:text-lg text-gray-300 leading-relaxed mb-7">
          {PROGRAM_EXTRAS[prog.slug]?.summary ?? prog.tagline}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-8 pt-6 border-t border-white/15">
          {BLIND_GIFTS.map((gift) => (
            <li key={gift} className="flex items-start gap-3 text-sm sm:text-base text-gray-200">
              <FiCheck className="w-5 h-5 mt-0.5 flex-shrink-0 text-brand-orange" aria-hidden="true" />
              {gift}
            </li>
          ))}
        </ul>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
          <Button href="/donate" size="lg" className="w-full sm:w-auto">
            Help a blind child
          </Button>
          <Link
            href={`/programs/${prog.slug}`}
            className="inline-flex items-center gap-2 text-base font-semibold text-white underline-offset-4 hover:underline"
          >
            About the campaign
            <FiArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Programmes in two plain groups: what has started, and what is planned next.
 * The group headings say the status, so the cards carry no tags.
 */
export default function ProgramCards({ programs }: { programs: ProgramListItem[] }) {
  const active = programs.filter((p) => p.slug === 'blind-children');
  const planned = programs.filter((p) => p.slug !== 'blind-children');

  return (
    <div className="space-y-16 sm:space-y-20">
      {active.map((prog) => (
        <FeaturedProgram key={prog.slug} prog={prog} />
      ))}

      {planned.length > 0 && (
        <div>
          <h3 className="text-2xl sm:text-3xl font-semibold text-brand-black tracking-tight mb-2">Planned next</h3>
          <p className="text-base text-gray-600 mb-6 sm:mb-8">These have not started yet. Each page explains the plan.</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {planned.map((prog) => (
              <li key={prog.slug}><ProgramCard prog={prog} cta="Read the plan" /></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
