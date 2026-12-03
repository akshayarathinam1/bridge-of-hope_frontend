import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';
import SectionHeading from '@/components/ui/SectionHeading';
import { PAGE_INFO, type PageInfoContent, type PageInfoKey } from '@/lib/page-info';

/** Plain text block near the end of a page. Nothing is collapsed, so all of it is in the page for search engines. */
export default function PageInfo({ page, className = 'bg-white' }: { page: PageInfoKey; className?: string }) {
  const { title, intro, items, links }: PageInfoContent = PAGE_INFO[page];
  return (
    <section className={`py-14 sm:py-20 border-t border-gray-100 ${className}`}>
      <div className="container-site">
        <SectionHeading title={title} subtitle={intro} />
        <div className="max-w-5xl mx-auto mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {items.map((item) => (
            <div key={item.title} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="text-base sm:text-lg font-bold text-brand-black">{item.title}</h3>
              <p className="mt-2 text-sm sm:text-base text-gray-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
        {links && (
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center gap-1.5 py-2.5 text-sm font-bold text-brand-navy underline underline-offset-4 hover:text-brand-red transition-colors"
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
