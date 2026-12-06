import Image from 'next/image';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa6';
import Button from '@/components/ui/Button';
import SectionLabel from '@/components/ui/SectionLabel';
import {
  BLIND_CAMPAIGN_SLUG,
  CAMPAIGN_PERIOD,
  DONATION_NOTE,
  FUNDRAISERS,
  GIFTS,
  donateHref,
  giftsPriced,
  inr,
  whatsappShareHref,
} from '@/lib/campaign';
import { fetchFundraiserStatus } from '@/lib/fundraisers';

/**
 * Blind campaign gifts: four plain cards (photo, name, one line, "Gift now") that link to the donate form,
 * then the starter pack as one flat row. A card is hidden while its campaign is missing, paused or ended.
 * The deadline is not repeated here; the sticky bar shows it.
 */
export default async function Fundraisers({ title, intro }: { title?: string; intro?: string } = {}) {
  const [pack, ...statuses] = await Promise.all(
    [BLIND_CAMPAIGN_SLUG, ...FUNDRAISERS.map((f) => f.slug)].map(fetchFundraiserStatus),
  );
  const cards = FUNDRAISERS.filter((_, i) => statuses[i]);
  if (!pack && cards.length === 0) return null;

  return (
    <section id="fundraisers" className="py-16 sm:py-24 bg-white">
      <div className="container-site">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-14">
          <SectionLabel>Blind Children Campaign</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight mb-3">
            {title ?? `Helping blind children ${CAMPAIGN_PERIOD}`}
          </h2>
          <p className="text-base sm:text-lg text-gray-600">{intro ?? 'Choose what to give before the campaign ends.'}</p>
        </div>

        {cards.length > 0 && (
          // Each card spans the same 5 rows (photo, name, title, text, button), so every part lines up across the row.
          // No row gap on the list: a subgrid would add it between a card's own rows. Cards space themselves with mb.
          <ul className="grid grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-0 sm:gap-x-8">
            {cards.map((card) => {
              const price = giftsPriced ? GIFTS.find((g) => g.id === card.giftId)?.priceInr : null;
              return (
                <li key={card.slug} className="group grid grid-rows-subgrid row-span-5 gap-y-0 mb-12">
                  {/* Same link as the button; hidden from keyboard and screen readers so it isn't announced twice. */}
                  <Link
                    href={donateHref(card.slug)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-gray-100 mb-4"
                  >
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(max-width: 1280px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <p className="text-sm text-gray-500 mb-1">
                    {card.label}
                    {price && ` · ${inr(price)}`}
                  </p>
                  <h3 className="text-base sm:text-lg font-semibold text-brand-black leading-snug mb-2">{card.title}</h3>
                  <p className="hidden sm:block text-sm text-gray-600 leading-relaxed mb-5">{card.reason}</p>
                  <div className="self-end">
                    <Button href={donateHref(card.slug)} size="sm" className="w-full sm:w-auto">
                      Gift now<span className="sr-only">: {card.cta ?? card.label}</span>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {pack && (
          <div className="mt-14 sm:mt-16 rounded-2xl bg-gray-50 px-6 py-8 sm:px-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="flex-1">
              <h3 className="text-xl sm:text-2xl font-semibold text-brand-black leading-snug mb-1">
                Starter pack: all three tools for one child
              </h3>
              <p className="text-sm sm:text-base text-gray-600">A cane, a Braille kit and an eye check-up together.</p>
            </div>
            <div className="flex items-center gap-4">
              <Button href={donateHref(BLIND_CAMPAIGN_SLUG)}>Give a starter pack</Button>
              <a
                href={whatsappShareHref('Help a blind child learn by touch', BLIND_CAMPAIGN_SLUG)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share the starter pack on WhatsApp"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-black"
              >
                <FaWhatsapp className="w-5 h-5" aria-hidden="true" />
                Share
              </a>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">{DONATION_NOTE}</p>
      </div>
    </section>
  );
}
