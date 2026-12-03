import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { POLICIES, policiesLive, policiesVisible, type Policy } from '@/lib/policies';
import { pageMetadata } from '@/lib/seo';

const findPolicy = (slug: Policy['slug']) => POLICIES.find((p) => p.slug === slug)!;

export function policyMetadata(slug: Policy['slug']) {
  const { title, description } = findPolicy(slug);
  return pageMetadata({ title, description, path: `/${slug}` });
}

/** Highlights the "[Decide: …]" notes, which only ever show in a local draft. */
function Text({ children }: { children: string }) {
  return children
    .split(/(\[Decide:[^\]]*\])/)
    .map((part, i) => (part.startsWith('[Decide:') ? <mark key={i} className="bg-yellow-200 px-1 rounded">{part}</mark> : part));
}

export default function PolicyPage({ slug }: { slug: Policy['slug'] }) {
  if (!policiesVisible) notFound();
  const policy = findPolicy(slug);

  return (
    <main className="min-h-screen bg-white text-brand-black">
      <PageHeader title={policy.title} breadcrumb={policy.title} />
      <article className="container-site max-w-3xl py-16 sm:py-20 text-gray-700 text-base leading-relaxed">
        {!policiesLive && (
          <p className="mb-8 rounded-2xl border border-yellow-400 bg-yellow-50 p-4 text-sm font-bold text-brand-black">
            Draft for review. This page is not on the live site.
          </p>
        )}
        <p className="text-sm text-gray-600 mb-4">Last updated: <Text>{policy.updated}</Text></p>
        <p className="text-lg">{policy.intro}</p>
        {policy.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl sm:text-2xl font-extrabold text-brand-black mb-3">{section.heading}</h2>
            {section.paragraphs?.map((p) => <p key={p} className="mb-3"><Text>{p}</Text></p>)}
            {section.bullets && (
              <ul className="list-disc pl-5 space-y-2">
                {section.bullets.map((b) => <li key={b}><Text>{b}</Text></li>)}
              </ul>
            )}
          </section>
        ))}
      </article>
    </main>
  );
}
