'use client';

import { createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { FiClock } from 'react-icons/fi';

export interface Deadline {
  daysLeft: number;
  /** e.g. "31 Dec 2026" */
  date: string;
}

/**
 * The blind children campaign's real end date, from the backend. null when there is no date or it
 * has passed, so every countdown on the site disappears by itself.
 */
const DeadlineContext = createContext<Deadline | null>(null);

export function CampaignDeadlineProvider({ value, children }: { value: Deadline | null; children: React.ReactNode }) {
  return <DeadlineContext.Provider value={value}>{children}</DeadlineContext.Provider>;
}

/** The campaign end date for text that needs it, or null once the campaign has ended. */
export const useDeadline = () => useContext(DeadlineContext);

const daysText = (days: number) => (days === 1 ? 'Last day' : `${days} days left`);

/** Small countdown line placed near donate buttons. */
export function DeadlineNote({ dark = false, className }: { dark?: boolean; className?: string }) {
  const deadline = useContext(DeadlineContext);
  if (!deadline) return null;
  return (
    <p
      className={clsx(
        'inline-flex items-center gap-2 text-sm sm:text-base font-bold',
        dark ? 'text-white' : 'text-brand-navy',
        className,
      )}
    >
      <FiClock className="w-4 h-4 flex-shrink-0 text-brand-orange" aria-hidden="true" />
      <span>
        {daysText(deadline.daysLeft)} to help blind children. Ends {deadline.date}.
      </span>
    </p>
  );
}

/** Bar at the bottom of every page except the donate pages, where the visitor is already giving. */
export function DeadlineBar() {
  const deadline = useContext(DeadlineContext);
  const pathname = usePathname();
  if (!deadline || pathname.startsWith('/donate')) return null;
  return (
    <>
      {/* Keeps the end of the footer clear of the fixed bar */}
      <div className="h-16 bg-[#222A59]" aria-hidden="true" />
      <aside
        aria-label="Campaign deadline"
        className="fixed bottom-0 inset-x-0 z-30 h-16 bg-brand-navy border-t-2 border-brand-orange text-white shadow-[0_-4px_20px_rgba(0,0,0,0.15)]"
      >
        <div className="container-site h-full flex items-center justify-between sm:justify-center gap-4 sm:gap-8">
          <p className="text-sm sm:text-base leading-tight">
            <strong className="font-extrabold text-brand-orange">{daysText(deadline.daysLeft)}</strong>
            {/* Shorter on phones so the line never wraps beside the button. */}
            <span className="hidden sm:inline"> to help blind children</span>
          </p>
          <Link
            href="/donate"
            className="flex-shrink-0 px-5 py-2.5 rounded-full bg-brand-orange text-white text-sm font-bold hover:bg-brand-orange-dark transition-colors"
          >
            Donate Now
          </Link>
        </div>
      </aside>
    </>
  );
}
