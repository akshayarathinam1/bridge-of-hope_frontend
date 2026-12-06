'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FiAlertCircle,
  FiArrowLeft,
  FiEdit2,
  FiHeart,
  FiInfo,
  FiLock,
  FiMail,
  FiSmartphone,
} from 'react-icons/fi';
import CheckoutSteps from '@/components/sections/CheckoutSteps';
import { apiMutate } from '@/lib/api';
import {
  clearCheckoutDraft,
  donateHrefFor,
  parseCheckoutDraft,
  readCheckoutDraftRaw,
  rememberPaymentFailure,
  subscribeNoop,
} from '@/lib/checkoutDraft';
import { rememberReceiptEmail } from '@/lib/emailCheck';
import { friendlyPaymentError } from '@/lib/paymentErrors';
import { loadRazorpay } from '@/lib/razorpay';
import type { CreateOrderResponse, VerifyResponse } from '@/types/api';

type Phase = 'idle' | 'starting' | 'paying' | 'verifying';

const inr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export default function CheckoutContent() {
  const router = useRouter();
  /* undefined during the server render and first hydration pass; then the stored draft (or null). */
  const raw = useSyncExternalStore(subscribeNoop, readCheckoutDraftRaw, () => undefined);
  const draft = useMemo(() => (raw === undefined ? undefined : parseCheckoutDraft(raw)), [raw]);

  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (draft === undefined) {
    return (
      <div className="flex flex-col items-center gap-4 pt-40 pb-24">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-red border-t-transparent" />
        <p className="text-sm text-gray-500">Loading your donation…</p>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="mx-auto max-w-md px-4 pt-40 pb-24 text-center">
        <FiInfo className="mx-auto mb-5 h-10 w-10 text-brand-navy" aria-hidden="true" />
        <h1 className="mb-2 text-2xl font-semibold text-brand-black">Let&apos;s start your donation</h1>
        <p className="mb-8 text-sm text-gray-600">
          Your donation details aren&apos;t here any more. This happens if the page was opened in a new tab or left
          open for a long time. Nothing has been charged.
        </p>
        <Link
          href="/donate"
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark"
        >
          Choose an amount
        </Link>
      </div>
    );
  }

  const editHref = donateHrefFor(draft);
  const busy = phase !== 'idle';

  const pay = async () => {
    setPhase('starting');
    setError('');
    setNotice('');

    if (!(await loadRazorpay())) {
      setError(
        "We couldn't open the secure payment window. Please check your connection, or switch off any ad or script blocker for this site, and try again.",
      );
      setPhase('idle');
      return;
    }

    const { data: order, status } = await apiMutate<CreateOrderResponse>(
      '/donations/create-order/',
      {
        full_name: draft.name,
        email: draft.email,
        phone: draft.phone || undefined,
        pan_number: draft.panNumber || undefined,
        amount: draft.amount,
        campaign_slug: draft.campaignSlug,
        wants_updates: draft.wantsUpdates,
      },
      'POST',
      { 'Idempotency-Key': draft.idempotencyKey },
    );

    if (status === 429) {
      setError('Too many attempts. Please wait a minute and try again.');
      setPhase('idle');
      return;
    }
    if (!order.success || !order.razorpay_order_id) {
      setError(order.message ?? "We couldn't start your payment. You haven't been charged. Please try again.");
      setPhase('idle');
      return;
    }

    /* Razorpay lets the donor retry inside its window after a failure, so a failure only
       sends them to our failed page if they then close the window. */
    let lastFailure = '';

    const rzp = new window.Razorpay({
      key: order.razorpay_key_id,
      order_id: order.razorpay_order_id,
      amount: order.amount_paise,
      currency: 'INR',
      name: 'Bridge of Hope Foundation',
      description: `Donation – ${draft.programName}`,
      prefill: {
        name: order.donor.name,
        email: order.donor.email,
        contact: order.donor.phone || draft.phone,
      },
      theme: { color: '#D92626' },
      modal: {
        ondismiss: () => {
          if (lastFailure) {
            rememberPaymentFailure(lastFailure);
            router.push('/donate/payment-failed');
            return;
          }
          setPhase('idle');
          setNotice("You closed the payment window, so nothing was charged. You can pay whenever you're ready.");
        },
      },
      handler: async (response) => {
        setPhase('verifying');
        const { data: verify } = await apiMutate<VerifyResponse>('/donations/verify/', {
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
        const donationId = verify.donation_id ?? order.donation_id;
        if (verify.success) {
          rememberReceiptEmail(draft.email);
          clearCheckoutDraft();
          router.replace(`/donate/thank-you?donation_id=${donationId}`);
        } else {
          /* The money may have left the donor's account; let the status check settle it. */
          rememberReceiptEmail(draft.email);
          router.replace(`/donate/payment-processing?donation_id=${donationId}`);
        }
      },
    });
    rzp.on('payment.failed', (resp) => {
      lastFailure = friendlyPaymentError(resp);
    });
    setPhase('paying');
    rzp.open();
  };

  return (
    /* Top padding clears the floating navbar (same as PageHeader). */
    <div className="container-site max-w-5xl pt-28 pb-16 sm:pt-36 lg:pt-40">
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={editHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-brand-black"
        >
          <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to details
        </Link>
        <CheckoutSteps current={1} />
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Left: what the donor is about to give. */}
        <section className="lg:col-span-7" aria-labelledby="review-heading">
          <h1 id="review-heading" className="mb-8 text-3xl font-semibold tracking-tight text-brand-black sm:text-4xl">
            Review your donation
          </h1>

          <div className="flex items-start gap-4">
            <FiHeart className="mt-1 h-6 w-6 shrink-0 text-brand-red" aria-hidden="true" />
            <div>
              <p className="text-sm text-gray-500">You&apos;re giving to</p>
              <p className="text-lg font-semibold text-brand-black">{draft.programName}</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-brand-black">{inr(draft.amount)}</p>
              {draft.giftLabel && <p className="mt-1 text-sm text-gray-600">Gives: {draft.giftLabel}</p>}
            </div>
          </div>

          <div className="my-8 border-t border-gray-200" />

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Your details</h2>
            <Link
              href={editHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy underline-offset-4 hover:underline"
            >
              <FiEdit2 className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Link>
          </div>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-gray-500">Name</dt>
              <dd className="font-medium text-brand-black break-words">{draft.name}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Receipt goes to</dt>
              <dd className="font-medium text-brand-black break-all">{draft.email}</dd>
            </div>
            {draft.phone && (
              <div>
                <dt className="text-gray-500">Phone</dt>
                <dd className="font-medium text-brand-black">{draft.phone}</dd>
              </div>
            )}
            {draft.panNumber && (
              <div>
                <dt className="text-gray-500">PAN for receipt</dt>
                <dd className="font-mono font-medium text-brand-black">
                  {draft.panNumber.slice(0, 2)}••••••{draft.panNumber.slice(-2)}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-gray-500">Campaign updates</dt>
              <dd className="font-medium text-brand-black">{draft.wantsUpdates ? 'Yes, by email' : 'No'}</dd>
            </div>
          </dl>
        </section>

        {/* Right: the pay panel, kept in view on wide screens. */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28" aria-label="Payment">
          <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-gray-600">Total</span>
              <span className="text-2xl font-semibold text-brand-black">{inr(draft.amount)}</span>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            {notice && !error && (
              <div role="status" className="flex items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                <FiInfo className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="button"
              onClick={pay}
              disabled={busy}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-red py-3.5 text-base font-semibold text-white transition-colors hover:bg-brand-red-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {phase === 'idle' ? (
                <>
                  <FiLock className="h-4 w-4" aria-hidden="true" />
                  Pay {inr(draft.amount)} securely
                </>
              ) : (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  {phase === 'starting' ? 'Opening secure payment…' : 'Waiting for payment…'}
                </>
              )}
            </button>

            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-3">
                <FiLock className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                <span>Payment is handled by Razorpay. We never see your card number or UPI PIN.</span>
              </li>
              <li className="flex items-start gap-3">
                <FiSmartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                <span>Pay with UPI, debit or credit card, or netbanking.</span>
              </li>
              <li className="flex items-start gap-3">
                <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                <span>Your receipt is emailed to you right after payment.</span>
              </li>
            </ul>

            <p className="border-t border-gray-100 pt-4 text-xs text-gray-500">
              Donations are one-time payments in Indian rupees. By paying you agree to our{' '}
              <Link href="/terms" className="underline underline-offset-2 hover:text-brand-black">terms</Link> and{' '}
              <Link href="/refund-policy" className="underline underline-offset-2 hover:text-brand-black">refund policy</Link>.
            </p>
          </div>
        </aside>
      </div>

      {/* After Razorpay returns: hold the page while we confirm, so the donor doesn't pay twice. */}
      {phase === 'verifying' && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="verifying-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white/95 px-6"
        >
          <div className="max-w-sm text-center">
            <span className="mx-auto mb-6 block h-12 w-12 animate-spin rounded-full border-4 border-brand-red border-t-transparent" />
            <h2 id="verifying-title" className="mb-2 text-xl font-semibold text-brand-black">
              Confirming your payment
            </h2>
            <p className="text-sm text-gray-600">This takes a few seconds. Please don&apos;t close or refresh this page.</p>
          </div>
        </div>
      )}
    </div>
  );
}
