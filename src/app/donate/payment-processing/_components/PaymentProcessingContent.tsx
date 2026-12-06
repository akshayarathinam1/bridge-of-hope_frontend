'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiClock, FiMessageCircle, FiRefreshCw } from 'react-icons/fi';
import { clearCheckoutDraft, rememberPaymentFailure } from '@/lib/checkoutDraft';
import type { DonationStatusResponse } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

const POLL_EVERY_MS = 3000;
const POLL_ROUNDS = 20; // about a minute; Razorpay's confirmation usually lands well within it

/**
 * Shown when Razorpay said the payment went through but our quick check couldn't confirm it
 * (a dropped connection, say). Razorpay also tells our server directly, so we wait for that.
 */
export default function PaymentProcessingContent() {
  const router = useRouter();
  const donationId = useSearchParams().get('donation_id');
  const [round, setRound] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const cancelled = useRef(false);

  const check = useCallback(async (): Promise<'done' | 'waiting'> => {
    if (!donationId) return 'waiting';
    try {
      const res = await fetch(`${API_BASE}/donations/${donationId}/status/`, { cache: 'no-store' });
      if (!res.ok) return 'waiting';
      const status: DonationStatusResponse = await res.json();
      if (status.status === 'paid') {
        clearCheckoutDraft();
        router.replace(`/donate/thank-you?donation_id=${donationId}`);
        return 'done';
      }
      if (status.status === 'failed') {
        rememberPaymentFailure(
          "Your bank or card provider didn't complete the payment. If money left your account, your bank usually returns it within a few working days; contact us if it doesn't.",
        );
        router.replace('/donate/payment-failed');
        return 'done';
      }
    } catch {
      /* offline for a moment; keep waiting */
    }
    return 'waiting';
  }, [donationId, router]);

  useEffect(() => {
    cancelled.current = false;
    let timer: ReturnType<typeof setTimeout>;
    let n = 0;
    const poll = async () => {
      const result = await check();
      if (cancelled.current || result === 'done') return;
      n += 1;
      setRound(n);
      if (n >= POLL_ROUNDS) {
        setGaveUp(true);
        return;
      }
      timer = setTimeout(poll, POLL_EVERY_MS);
    };
    if (!gaveUp) poll();
    return () => {
      cancelled.current = true;
      clearTimeout(timer);
    };
  }, [check, gaveUp]);

  if (!donationId) {
    return (
      <div className="mx-auto max-w-md text-center">
        <h1 className="mb-3 text-2xl font-semibold text-brand-black">We couldn&apos;t find this payment</h1>
        <p className="mb-8 text-sm text-gray-600">
          If money left your account, please don&apos;t pay again. Contact us with the time of payment and we&apos;ll
          sort it out.
        </p>
        <Link
          href="/contact"
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white hover:bg-brand-red-dark"
        >
          Contact us
        </Link>
      </div>
    );
  }

  if (gaveUp) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <FiClock className="mx-auto mb-6 h-14 w-14 text-brand-navy" strokeWidth={1.5} aria-hidden="true" />
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-brand-black">Still confirming your payment</h1>
        <p className="mb-3 text-base leading-relaxed text-gray-600">
          This is taking longer than usual. <span className="font-semibold text-brand-black">Please don&apos;t pay again.</span>
        </p>
        <p className="mb-8 text-sm leading-relaxed text-gray-600">
          As soon as Razorpay confirms the payment we&apos;ll email your receipt. You can close this page. If you
          don&apos;t get the receipt within a few hours, contact us and we&apos;ll check it for you.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setGaveUp(false)}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white hover:bg-brand-red-dark"
          >
            <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
            Check again
          </button>
          <Link
            href="/contact"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-brand-navy px-7 py-3 text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white"
          >
            <FiMessageCircle className="h-4 w-4" aria-hidden="true" />
            Contact us
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md text-center" role="status" aria-live="polite">
      <span className="mx-auto mb-6 block h-12 w-12 animate-spin rounded-full border-4 border-brand-red border-t-transparent" />
      <h1 className="mb-3 text-2xl font-semibold text-brand-black sm:text-3xl">Confirming your payment</h1>
      <p className="text-sm leading-relaxed text-gray-600">
        Razorpay has your payment and we&apos;re waiting for its confirmation. This usually takes a few seconds.
        Please don&apos;t pay again or close this page.
      </p>
      {round >= 5 && <p className="mt-4 text-xs text-gray-500">Still checking…</p>}
    </div>
  );
}
