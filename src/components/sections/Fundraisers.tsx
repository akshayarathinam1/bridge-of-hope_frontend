import Image from 'next/image';
import { FaWhatsapp } from 'react-icons/fa6';
import { DeadlineNote } from '@/components/CampaignDeadline';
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
import { SITE_IMAGES } from '@/lib/images';
import { fetchFundraiserStatus, type FundraiserStatus } from '@/lib/fundraisers';

/** The campaign's real end date. No money totals or donation counts are shown. */
function EndsLine({ status, dark = false }: { status: FundraiserStatus; dark?: boolean }) {
  if (!status.endsLabel) return null;
  return (
    <p className={`mb-5 text-sm font-bold ${dark ? 'text-white' : 'text-brand-navy'}`}>{status.endsLabel}</p>
  );
}

function ShareButton({ title, cause, dark = false }: { title: string; cause: string; dark?: boolean }) {
  return (
    <a
      href={whatsappShareHref(title, cause)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Share on WhatsApp: ${title}`}
      className={`w-12 h-12 flex-shrink-0 inline-flex items-center justify-center rounded-full border-2 transition-colors ${
        dark
          ? 'border-white/60 text-white hover:bg-white hover:text-brand-black'
          : 'border-gray-200 text-emerald-700 hover:border-emerald-600'
      }`}
    >
      <FaWhatsapp className="w-5 h-5" aria-hidden="true" />
    </a>
  );
}

/** Blind campaign fundraisers. A card is hidden while its campaign is missing, paused or ended. */
export default async function Fundraisers({ title, intro }: { title?: string; intro?: string } = {}) {
  const [pack, ...statuses] = await Promise.all(
    [BLIND_CAMPAIGN_SLUG, ...FUNDRAISERS.map((f) => f.slug)].map(fetchFundraiserStatus),
  );
  const cards = FUNDRAISERS.flatMap((f, i) => {
    const status = statuses[i];
    return status ? [{ ...f, status }] : [];
  });
  if (!pack && cards.length === 0) return null;

  return (
    <section id="fundraisers" className="py-16 sm:py-20 md:py-24 bg-white">
      <div className="container-site">
        <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
          <SectionLabel>Blind Children Campaign</SectionLabel>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-black tracking-tight leading-tight mb-3">
            {title ?? (
              <>
                Helping <span className="text-brand-orange">blind children</span> {CAMPAIGN_PERIOD}
              </>
            )}
          </h2>
          <p className="text-base sm:text-lg text-gray-600">{intro ?? 'Choose what to give before the campaign ends.'}</p>
          <DeadlineNote className="mt-3" />
        </div>

        {cards.length > 0 && (
          <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {cards.map((card) => {
              const price = giftsPriced ? GIFTS.find((g) => g.id === card.giftId)?.priceInr : null;
              return (
                <li
                  key={card.slug}
                  className="flex flex-col rounded-3xl overflow-hidden bg-white border border-gray-200 shadow-sm"
                >
                  <div className="relative h-52 bg-gray-100">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-sm font-bold text-brand-orange mb-1.5">
                      {card.label}
                      {price && ` · ${inr(price)} each`}
                    </p>
                    <h3 className="text-xl font-extrabold text-brand-black leading-snug mb-2">{card.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed mb-5">{card.reason}</p>
                    <div className="mt-auto">
                      <EndsLine status={card.status} />
                      <div className="flex items-center gap-3">
                        <Button href={donateHref(card.slug)} className="flex-1 px-4!">
                          <span>
                            {card.cta ?? (
                              <>
                                Donate<span className="sr-only"> for {card.label}</span>
                              </>
                            )}
                          </span>
                        </Button>
                        <ShareButton title={card.title} cause={card.slug} />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {pack && (
          <div className="relative isolate overflow-hidden mt-5 sm:mt-6 rounded-3xl bg-brand-navy text-white text-center px-5 py-12 sm:px-10 sm:py-16">
            <Image
              src={SITE_IMAGES.heroBraille}
              alt=""
              fill
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="object-cover -z-20"
            />
            <div className="absolute inset-0 -z-10 bg-brand-navy/80" aria-hidden="true" />
            <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug mb-2">Starter pack: all three tools for one child</h3>
            <p className="text-sm sm:text-base text-gray-200 mb-6">A cane, a Braille kit and an eye check-up together.</p>
            <EndsLine status={pack} dark />
            <div className="flex items-center justify-center gap-3">
              <Button href={donateHref(BLIND_CAMPAIGN_SLUG)}>Give a starter pack</Button>
              <ShareButton title="Help a blind child learn by touch" cause={BLIND_CAMPAIGN_SLUG} dark />
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">{DONATION_NOTE}</p>
      </div>
    </section>
  );
}
