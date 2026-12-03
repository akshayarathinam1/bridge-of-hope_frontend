import Image from 'next/image';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import PageInfo from '@/components/sections/PageInfo';
import CtaBanner from '@/components/sections/CtaBanner';
import { UPDATES } from '@/lib/campaign';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Where Your Donation Goes',
  description:
    'See where your donation goes. We will post bills and handover photos from our blind children campaign in Chennai here, starting with the first one.',
  path: '/updates',
});

/** Bills and handover photos. Entries are added to UPDATES in src/lib/campaign.ts. */
export default function UpdatesPage() {
  return (
    <main className="min-h-screen bg-white text-brand-black">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Updates', path: '/updates' }])} />
      <PageHeader title="See where your donation goes" subtitle="Donation bills and handover photos, in one place." breadcrumb="Updates" />

      <section className="py-16 sm:py-20 bg-white">
        <div className="container-site max-w-4xl">
          <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-10">
            You should not have to wonder what happened to your gift. We will show it here.
          </p>

          {UPDATES.length === 0 ? (
            <div className="rounded-3xl border border-gray-200 bg-gray-50 p-8 sm:p-10 text-center">
              <h2 className="text-xl sm:text-2xl font-extrabold mb-2">No updates yet</h2>
              <p className="text-gray-600 text-sm sm:text-base mb-6">
                Our first bill is not here yet, because this campaign is just starting. When we buy the first items, the bill will appear here. Photos will follow only with consent.
              </p>
              <Button href="/donate">Help make the first update possible</Button>
            </div>
          ) : (
            <ul className="space-y-8">
              {UPDATES.map((update) => (
                <li key={`${update.date}-${update.title}`} className="rounded-3xl border border-gray-200 p-6 sm:p-8">
                  <p className="text-xs font-bold text-brand-red mb-1">{update.date}</p>
                  <h2 className="text-lg sm:text-xl font-extrabold mb-2">{update.title}</h2>
                  {update.text && <p className="text-gray-600 text-sm sm:text-base mb-4">{update.text}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {update.bill && (
                      <a href={update.bill} target="_blank" rel="noopener noreferrer" className="relative block h-64 rounded-2xl overflow-hidden bg-gray-100">
                        <Image src={update.bill} alt={`Bill: ${update.title}`} fill sizes="(max-width: 640px) 100vw, 420px" className="object-contain" />
                      </a>
                    )}
                    {update.photo && (
                      <div className="relative h-64 rounded-2xl overflow-hidden bg-gray-100">
                        <Image src={update.photo} alt={update.title} fill sizes="(max-width: 640px) 100vw, 420px" className="object-cover" />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <PageInfo page="updates" className="bg-gray-50" />
      <CtaBanner />
    </main>
  );
}
