import Link from "next/link";
import HeroSlideshow from "@/components/sections/HeroSlideshow";
import Button from "@/components/ui/Button";
import { FiArrowRight } from "react-icons/fi";
import type { HeroSection } from "@/types/api";
import { TRUST } from '@/lib/campaign';
import { splitHighlight } from "@/lib/content";

/* Shown until the dashboard's Site text → Banner is filled in (or if the API is down). */
const DEFAULT_HERO = {
  title: "Help people in Chennai learn, heal and live with dignity",
  subtitle: "We are an NGO in Royapuram, Chennai. We care about education, elder care, medical care and social service. Our first step is helping blind children, and you can be part of it today.",
  cta_text: "Choose my gift",
  cta_link: "/donate",
};

/* The earlier blind children banner may still be saved in the dashboard; it counts as not filled in. */
const RETIRED_TITLE = "Give a blind child the power to learn.";

/**
 * Home page banner: headline, one line and one button over a full-width slideshow with a navy overlay.
 * Headline, line and button come from Site text → Banner.
 */
export default function Hero({ hero: saved }: { hero?: HeroSection | null }) {
  const hero = saved?.title?.trim() === RETIRED_TITLE ? null : saved;
  const title = hero?.title?.trim() || DEFAULT_HERO.title;
  const subtitle = hero ? hero.subtitle : DEFAULT_HERO.subtitle;
  const ctaText = hero?.cta_text?.trim() || DEFAULT_HERO.cta_text;
  const ctaLink = hero?.cta_link?.trim() || DEFAULT_HERO.cta_link;
  const [lead, highlight] = splitHighlight(title);
  return (
    <section
      id="hero"
      className="relative min-h-[88svh] lg:min-h-[80vh] flex items-center overflow-hidden bg-[#222A59]"
    >
      {/* Slideshow across the whole banner, under a navy overlay so the text stays readable. */}
      <HeroSlideshow />
      {/* Navy overlay: even on phones; on wide screens darker behind the text on the left, lighter on the right. */}
      <div
        className="absolute inset-0 lg:hidden"
        style={{ backgroundImage: "linear-gradient(rgba(34,42,89,0.85), rgba(34,42,89,0.65))" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 hidden lg:block"
        style={{ backgroundImage: "linear-gradient(to right, rgba(34,42,89,0.92), rgba(34,42,89,0.7) 45%, rgba(34,42,89,0.35))" }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-site pt-32 pb-16 sm:pt-36 lg:py-32">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-[1.12] tracking-tight mb-5 sm:mb-6 break-words">
            {lead && <>{lead}{" "}</>}
            <span className="relative inline-block text-white">
              {highlight}
              <svg
                className="absolute -bottom-2 left-0 w-full h-3 text-brand-red"
                viewBox="0 0 300 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path d="M2 9C70 3 200 3 298 9" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          {subtitle && (
            <p className="text-base sm:text-lg text-gray-200 leading-relaxed max-w-xl mb-8">
              {subtitle}
            </p>
          )}

          {TRUST.tamilLine && (
            <p lang="ta" className="text-base text-white mb-8">{TRUST.tamilLine}</p>
          )}

          {/* Phones: button and link stacked on one centre line, both full width. Wider screens: side by side. */}
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-8">
            <Button href={ctaLink} size="lg" variant="primary" className="w-full sm:w-auto">
              {ctaText}
            </Button>
            <Link
              href="/programs/blind-children"
              className="inline-flex min-h-11 items-center justify-center gap-2 text-base font-semibold text-white underline-offset-4 hover:underline sm:justify-start"
            >
              About the campaign
              <FiArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
