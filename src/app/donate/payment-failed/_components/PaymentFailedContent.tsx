'use client';

import { useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { FiMessageCircle, FiRefreshCw, FiXCircle } from 'react-icons/fi';
import {
  donateHrefFor,
  parseCheckoutDraft,
  readCheckoutDraftRaw,
  readPaymentFailure,
  subscribeNoop,
} from '@/lib/checkoutDraft';

const GENERAL_REASON =
  "Your payment didn't go through. You haven't been charged. Please try again or use a different payment method.";

export default function PaymentFailedContent() {
  const raw = useSyncExternalStore(subscribeNoop, readCheckoutDraftRaw, () => null);
  const reason = useSyncExternalStore(subscribeNoop, readPaymentFailure, () => null);
  const draft = useMemo(() => parseCheckoutDraft(raw), [raw]);

  /* With the details still here, "Try again" goes straight back to Pay; otherwise to the form. */
  const retryHref = draft ? '/donate/checkout' : '/donate';

  return (
    <div className="mx-auto max-w-lg text-center">
      <FiXCircle className="mx-auto mb-6 h-14 w-14 text-brand-red" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
        Your payment didn&apos;t go through
      </h1>
      <p className="mb-8 text-base leading-relaxed text-gray-600">{reason || GENERAL_REASON}</p>

      {draft && (
        <p className="mb-8 text-sm text-gray-500">
          Your donation of{' '}
          <span className="font-semibold text-brand-black">₹{draft.amount.toLocaleString('en-IN')}</span> to{' '}
          {draft.programName} is ready to try again. Your details are saved.
        </p>
      )}

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={retryHref}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark"
        >
          <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </Link>
        <Link
          href={donateHrefFor(draft)}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-brand-navy px-7 py-3 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
        >
          Change amount or details
        </Link>
      </div>

      <div className="mt-12 border-t border-gray-200 pt-6 text-sm text-gray-600">
        <p className="mb-2 font-semibold text-brand-black">Things that often help</p>
        <ul className="mx-auto max-w-sm space-y-1 text-left list-disc pl-5">
          <li>Try UPI if your card was declined, or another card.</li>
          <li>Check that your bank allows online payments.</li>
          <li>If money left your account, don&apos;t pay again. Contact us and we&apos;ll sort it out.</li>
        </ul>
        <Link
          href="/contact"
          className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-navy underline-offset-4 hover:underline"
        >
          <FiMessageCircle className="h-4 w-4" aria-hidden="true" />
          Contact us
        </Link>
      </div>
    </div>
  );
}
