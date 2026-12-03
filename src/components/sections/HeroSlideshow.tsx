'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { clsx } from 'clsx';
import { FiPause, FiPlay } from 'react-icons/fi';
import { SITE_IMAGES } from '@/lib/images';

/* One photo per initiative. Sources: public/assets/CREDITS.md. */
const SLIDES = [
  { src: SITE_IMAGES.educationClassroom, label: 'Education', position: 'object-center' },
  { src: SITE_IMAGES.elderVolunteer, label: 'Elder Care', position: 'object-center' },
  { src: SITE_IMAGES.heroBraille, label: 'Blind Children', position: 'object-center' },
  { src: SITE_IMAGES.healthWorker, label: 'Medical Care', position: 'object-[35%_center]' },
  { src: SITE_IMAGES.volunteerGroup, label: 'Social Service', position: 'object-center' },
];

const SLIDE_MS = 5000;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Cross-fading photos behind the home page banner. Does not play by itself for reduced motion. */
export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  // Slides rendered so far: the current one and the next, so later photos don't slow the first load.
  const [loaded, setLoaded] = useState(2);
  const [choice, setChoice] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const playing = choice ?? !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setIndex((index + 1) % SLIDES.length);
      setLoaded((n) => Math.max(n, Math.min(index + 3, SLIDES.length)));
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [playing, index]);

  const current = SLIDES[index];

  return (
    <>
      {SLIDES.slice(0, loaded).map((slide, i) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 62vw"
          className={clsx(
            'object-cover transition-opacity duration-1000 motion-reduce:transition-none',
            slide.position,
            i === index ? 'opacity-100' : 'opacity-0',
          )}
          priority={i === 0}
          // Our own photos in public/assets are already resized and compressed, so serve them directly.
          unoptimized
        />
      ))}
      <div className="absolute -inset-px bg-gradient-to-b from-[#222A59] from-[2%] via-[#222A59]/10 to-[#222A59]/20 lg:bg-gradient-to-r lg:via-[#222A59]/30 lg:to-transparent" />

      <div className="absolute z-10 inset-x-0 bottom-3 lg:bottom-10 flex items-center justify-center gap-2 px-4">
        <p className="px-4 py-1.5 rounded-full bg-brand-orange text-white text-xs sm:text-sm font-bold text-center">
          {current.label}
        </p>
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-[#222A59]/80 text-white hover:bg-[#222A59] cursor-pointer"
        >
          {playing ? <FiPause className="w-4 h-4" aria-hidden="true" /> : <FiPlay className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
