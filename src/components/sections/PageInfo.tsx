import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import { PAGE_INFO, type PageInfoContent, type PageInfoKey } from '@/lib/page-info';

/** Plain text block near the end of a page. Nothing is collapsed, so all of it is in the page for search engines. */
export default function PageInfo({ page, className = 'bg-white' }: { page: PageInfoKey; className?: string }) {
  const { title, intro, items, links }: PageInfoContent = PAGE_INFO[page];
  return (
    <section className={`py-16 sm:py-24 border-t border-gray-100 ${className}`}>
      <div className="container-site">
        <SectionHeading title={title} subtitle={intro} />
        <dl className="max-w-5xl mx-auto mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-gray-200">
          {items.map((item) => (
            <div key={item.title} className="py-5 sm:py-6 border-b border-gray-200">
              <dt className="text-base sm:text-lg font-semibold text-brand-black">{item.title}</dt>
              <dd className="mt-1.5 text-sm sm:text-base text-gray-600 leading-relaxed">{item.text}</dd>
            </div>
          ))}
        </dl>
        {links && (
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1.5 py-2.5 text-sm font-semibold text-brand-black underline underline-offset-4 hover:text-brand-orange transition-colors"
                >
                  {link.label}
                  <FiArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
