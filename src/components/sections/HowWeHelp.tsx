import Image from 'next/image';
import Link from 'next/link';
import SectionLabel from '@/components/ui/SectionLabel';
import { DeadlineNote } from '@/components/CampaignDeadline';
import Button from '@/components/ui/Button';
import { SITE_IMAGES } from '@/lib/images';
import { BLIND_PAGE_HREF, INITIATIVE_LINKS } from '@/lib/initiatives';

/** The blind children campaign is featured; the other programmes are linked beside it. */
export default function HowWeHelp() {
  return (
    <section id="how-we-help" className="bg-gray-50/70 py-16 sm:py-20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <SectionLabel>How We Help</SectionLabel>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-brand-black tracking-tight leading-tight mt-1 mb-4">
              Where we <span className="text-brand-orange">go next</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-xl">
              We are starting with blind children. Our plans after that are elder care, education, orphan care, medical help and social service.
            </p>
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              {INITIATIVE_LINKS.filter((item) => item.href !== BLIND_PAGE_HREF).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-gray-200 text-sm font-bold text-brand-black hover:border-brand-orange transition-colors"
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Button href="/programs" variant="outline" className="mt-5 w-full sm:w-auto">
              Read our plans
            </Button>
            <DeadlineNote className="mt-5 flex" />
          </div>

          <article className="rounded-3xl overflow-hidden bg-white border border-gray-200 shadow-lg">
            <div className="relative h-52 sm:h-64">
              <Image
                src={SITE_IMAGES.primaryClass}
                alt="Smiling schoolgirl writing in a notebook in a classroom"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-3">
                Active now
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-brand-black mb-2">Blind Children</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
                New dresses, Braille kits, white canes and eye check-ups for blind children.
              </p>
              <Button href="/donate" className="w-full sm:w-auto">
                Give a starter pack
              </Button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
