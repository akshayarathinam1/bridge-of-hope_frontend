import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import SectionLabel from '@/components/ui/SectionLabel';
import { BLIND_PAGE_HREF, INITIATIVE_LINKS } from '@/lib/initiatives';

/**
 * The programmes planned after the blind children campaign: a short intro on the left and a plain
 * divided list on the right. The campaign itself is shown in the gift section above, so it isn't repeated here.
 */
export default function HowWeHelp() {
  const planned = INITIATIVE_LINKS.filter((item) => item.href !== BLIND_PAGE_HREF);
  return (
    <section id="how-we-help" className="bg-gray-50/70 py-16 sm:py-24">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-20">
          <div className="lg:col-span-2">
            <SectionLabel>How We Help</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight mb-3">
              Where we go next
            </h2>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-md mb-6">
              We are starting with blind children. After that, we plan to work on these.
            </p>
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 text-base font-semibold text-brand-black underline-offset-4 hover:underline"
            >
              Read our plans
              <FiArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="lg:col-span-3 divide-y divide-gray-200 border-y border-gray-200">
            {planned.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex items-center gap-4 py-5">
                  <item.icon className="w-5 h-5 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-base sm:text-lg font-semibold text-brand-black">{item.label}</span>
                    <span className="block text-sm text-gray-500">{item.desc}</span>
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-gray-500">Planned</span>
                  <FiArrowRight
                    className="w-4 h-4 flex-shrink-0 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-black"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
