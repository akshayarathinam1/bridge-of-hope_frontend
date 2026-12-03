'use client';

import { motion } from "framer-motion";
import HeroSlideshow from "@/components/sections/HeroSlideshow";
import Button from "@/components/ui/Button";
import { FiActivity, FiArrowUpRight, FiBookOpen, FiSun, FiUsers } from "react-icons/fi";
import { splitHighlight } from "@/lib/content";
import type { HeroSection } from "@/types/api";
import { TRUST } from '@/lib/campaign';
import Link from "next/link";
import { useDeadline } from '@/components/CampaignDeadline';

/* None of these has started, so each one says "Planned". Remove the label when a programme begins. */
const CAUSES = [
  { name: "Education", line: "A book can open a child's future.", href: "/programs/education", icon: FiBookOpen },
  { name: "Elder care", line: "No one should grow old feeling forgotten.", href: "/programs/elderly-care", icon: FiSun },
  { name: "Medical care", line: "Illness is hard enough without worrying about the cost.", href: "/programs/medical-support", icon: FiActivity },
  { name: "Social service", line: "Anyone can have a hard month.", href: "/programs/social-services", icon: FiUsers },
];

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
 * Home page banner. Headline, line and button come from Site text → Banner.
 * A slideshow of the initiatives sits on the right and fades into navy; on phones it comes below the buttons.
 */
export default function Hero({ hero: saved }: { hero?: HeroSection | null }) {
  const hero = saved?.title?.trim() === RETIRED_TITLE ? null : saved;
  const title = hero?.title?.trim() || DEFAULT_HERO.title;
  const subtitle = hero ? hero.subtitle : DEFAULT_HERO.subtitle;
  const ctaText = hero?.cta_text?.trim() || DEFAULT_HERO.cta_text;
  const ctaLink = hero?.cta_link?.trim() || DEFAULT_HERO.cta_link;
  const [lead, highlight] = splitHighlight(title);
  const deadline = useDeadline();
  return (
    <section
      id="hero"
      suppressHydrationWarning
      className="relative lg:min-h-[92vh] flex flex-col lg:flex-row lg:items-center overflow-hidden bg-[#222A59]"
    >
      {/* Hero Content */}
      <div className="relative z-10 container-site pt-36 pb-10 sm:pt-40 sm:pb-14 lg:pt-36 lg:pb-16" suppressHydrationWarning>
        <div className="max-w-2xl lg:max-w-[52%]">
            {/* Main Display Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl font-extrabold text-white leading-[1.12] tracking-tight mb-5 sm:mb-6 break-words"
            >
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
                  <path
                    d="M2 9C70 3 200 3 298 9"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            {/* Subtitle */}
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-base sm:text-lg text-gray-200 leading-relaxed max-w-xl mb-6 sm:mb-7 font-normal"
              >
                {subtitle}
              </motion.p>
            )}

            {TRUST.tamilLine && (
              <p lang="ta" className="text-base sm:text-lg text-white font-semibold mb-8 sm:mb-10">{TRUST.tamilLine}</p>
            )}

            <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-8 gap-y-4 max-w-xl mb-6">
              {CAUSES.map(({ name, line, href, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className="group flex items-start gap-3">
                    <Icon className="mt-0.5 w-5 h-5 shrink-0 text-white" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-bold text-white">
                        <span className="underline-offset-4 group-hover:underline">{name}</span>
                        <span className="ml-2 text-xs font-normal text-gray-300">Planned</span>
                      </span>
                      <span className="mt-1 block text-xs sm:text-sm text-gray-300 leading-snug">{line}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mb-5 text-sm sm:text-base font-bold text-white">
              Starting now: blind children.{deadline && ` Campaign ends ${deadline.date}.`}
            </p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-5"
            >
              <Button href={ctaLink} size="lg" variant="primary" className="w-full sm:w-auto">
                <span>{ctaText}</span>
                <FiArrowUpRight className="w-5 h-5" aria-hidden="true" />
              </Button>

              <Button href="/updates" size="lg" variant="outline-white" className="w-full sm:w-auto">
                <span>See how donations are used</span>
                <FiArrowUpRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </motion.div>
        </div>
      </div>

      {/* Photos */}
      <div
        suppressHydrationWarning
        className="relative w-full h-80 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%]"
      >
        <HeroSlideshow />
      </div>
    </section>
  );
}
