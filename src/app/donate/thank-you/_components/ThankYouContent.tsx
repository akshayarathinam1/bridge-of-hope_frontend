'use client';

import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiArrowUpRight,
  FiHeart,
} from 'react-icons/fi';
import type { DonationStatusResponse } from '@/types/api';
import { readReceiptEmail } from '@/lib/emailCheck';
import { BLIND_CAMPAIGN_SLUG, whatsappShareHref } from '@/lib/campaign';
import BankTransferDetails from '@/components/sections/BankTransferDetails';

/* sessionStorage never changes while this page is open, so there is nothing to subscribe to. */
const subscribeNoop = () => () => {};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

export default function ThankYouContent() {
  const params = useSearchParams();
  const donationId = params.get('donation_id');

  const [status, setStatus] = useState<DonationStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Read on the client only; the server render (and first hydration pass) sees null.
  const receiptEmail = useSyncExternalStore(subscribeNoop, readReceiptEmail, () => null);
  const [pollCount, setPollCount] = useState(0);

  const fetchStatus = useCallback(async () => {
    if (!donationId) {
      setError("We couldn't find your donation. Please check your email for a confirmation.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/donations/${donationId}/status/`,
        { cache: 'no-store' },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: DonationStatusResponse = await res.json();
      setStatus(data);
      setLoading(false);
      return data;
    } catch {
      setError("We couldn't load your donation details right now. Your payment is safe. Please check your email for confirmation or contact us.");
      setLoading(false);
    }
  }, [donationId]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      const data = await fetchStatus();
      setPollCount((c) => c + 1);

      /* Keep polling if receipt is still being generated (max 5 retries) */
      if (
        data &&
        data.status === 'paid' &&
        data.receipt.status === 'pending' &&
        pollCount < 5
      ) {
        timer = setTimeout(poll, 3000);
      }
    };

    poll();
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donationId]);

  /* ── Loading ──────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <span className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Confirming your donation…</p>
      </div>
    );
  }

  /* ── Error ────────────────────────────────────────────────────────────── */
  if (error || !status) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5">
          <FiAlertCircle className="w-8 h-8 text-brand-red" />
        </div>
        <h2 className="text-xl font-extrabold text-brand-black mb-2">
          Something Went Wrong
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          {error || 'We could not load your donation details.'}
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-red text-white text-sm font-bold hover:bg-brand-red-dark transition-colors"
        >
          Contact Support
        </Link>
      </div>
    );
  }

  /* ── Bank transfer awaiting confirmation ─────────────────────────────── */
  if (status.payment_method === 'bank_transfer' && status.status === 'created') {
    const amountLabel = `₹${status.amount_inr.toLocaleString('en-IN')}`;
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg mx-auto"
      >
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-brand-orange-light border-2 border-brand-orange/30 flex items-center justify-center mx-auto mb-6">
            <FiClock className="w-10 h-10 text-amber-500" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-brand-black tracking-tight mb-2">
            Thank You{status.donor_first_name ? `, ${status.donor_first_name}` : ''}!
          </h1>
          <p className="text-brand-orange font-semibold text-sm mb-6">
            Your {amountLabel} donation to {status.campaign} is recorded.
          </p>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 text-center text-sm text-gray-600 leading-relaxed mb-6">
          Once your UPI / bank payment reaches our account, we&apos;ll match it using your reference code and email your receipt
          {receiptEmail ? <> to <span className="font-bold text-brand-black">{receiptEmail}</span></> : ''}, usually within
          1–2 working days.
          {status.bank_reference_submitted && (
            <span className="block mt-2 text-xs font-semibold text-emerald-700">
              Your transaction ID / UTR has been submitted for verification.
            </span>
          )}
        </div>

        {status.reference_code && (
          <details className="group bg-white border border-gray-100 rounded-3xl shadow-[0_4px_40px_-8px_rgba(0,0,0,0.10)] mb-8">
            <summary className="cursor-pointer list-none px-6 py-4 text-sm font-bold text-brand-black flex items-center justify-between">
              Haven&apos;t paid yet? Open QR code &amp; payment details
              <span className="text-gray-400 transition-transform group-open:rotate-180">⌄</span>
            </summary>
            <div className="px-6 pb-6 sm:px-7">
              <BankTransferDetails
                donationId={status.donation_id}
                referenceCode={status.reference_code}
                amountInr={status.amount_inr}
                programName={status.campaign}
                showDoneButton={false}
                initialUtrSubmitted={Boolean(status.bank_reference_submitted)}
              />
            </div>
          </details>
        )}

        <p className="text-center text-xs text-gray-400">
          Questions? Please{' '}
          <Link href="/contact" className="underline hover:text-brand-red">contact us</Link>.
        </p>
      </motion.div>
    );
  }

  /* ── Payment failed ───────────────────────────────────────────────────── */
  if (status.status === 'failed') {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5">
          <FiAlertCircle className="w-8 h-8 text-brand-red" />
        </div>
        <h2 className="text-xl font-extrabold text-brand-black mb-2">
          Payment Could Not Be Processed
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Your payment did not go through. No amount has been charged. Please try again.
        </p>
        <Link
          href="/donate"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-red text-white text-sm font-bold hover:bg-brand-red-dark transition-colors"
        >
          Try Again
        </Link>
      </div>
    );
  }

  /* ── Success ──────────────────────────────────────────────────────────── */
  const amountFormatted = `₹${status.amount_inr.toLocaleString('en-IN')}`;
  const receiptReady = status.receipt.status === 'generated' || status.receipt.status === 'sent';
  const receiptPending = status.receipt.status === 'pending';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-lg mx-auto text-center"
    >
      {/* Success icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
        className="w-20 h-20 rounded-full bg-green-50 border-2 border-green-200 flex items-center justify-center mx-auto mb-6"
      >
        <FiCheckCircle className="w-10 h-10 text-green-500" />
      </motion.div>

      <h1 className="text-3xl sm:text-4xl font-black text-brand-black tracking-tight mb-2">
        {/blind/i.test(status.campaign) ? (
          'Thank you. You chose to help a child.'
        ) : (
          <>Thank You{status.donor_first_name ? `, ${status.donor_first_name}` : ''}!</>
        )}
      </h1>
      <p className="text-brand-orange font-semibold text-sm mb-8">
        Your donation has been received.
        {/blind/i.test(status.campaign) && ' We will post the bills on our Updates page after the handover. Would you share this campaign with one person who would care too?'}
      </p>
      {/blind/i.test(status.campaign) && (
        <a
          href={whatsappShareHref('Help a blind child learn by touch', BLIND_CAMPAIGN_SLUG)}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-8 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-bold"
        >
          Share on WhatsApp
        </a>
      )}

      {/* Donation summary card */}
      <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 text-left mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</span>
          <span className="text-lg font-black text-brand-black">{amountFormatted}</span>
        </div>
        <div className="border-t border-gray-200" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Campaign</span>
          <span className="text-sm font-semibold text-brand-black capitalize">{status.campaign}</span>
        </div>
        {status.receipt.receipt_number && (
          <>
            <div className="border-t border-gray-200" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Receipt No.</span>
              <span className="text-sm font-mono text-brand-black">{status.receipt.receipt_number}</span>
            </div>
          </>
        )}
      </div>

      {/* Receipt emailed / pending */}
      {receiptReady ? (
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-green-50 border border-green-200 text-green-700 text-sm font-semibold mb-5">
          <FiCheckCircle className="w-4 h-4" />
          {receiptEmail ? <>Your receipt has been emailed to <span className="font-bold">{receiptEmail}</span></> : 'Your receipt has been emailed to you.'}
        </div>
      ) : receiptPending ? (
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand-orange-light border border-brand-orange/30 text-brand-navy text-sm font-semibold mb-5">
          <FiClock className="w-4 h-4 animate-pulse" />
          {receiptEmail ? <>Your receipt is on its way to <span className="font-bold">{receiptEmail}</span>…</> : 'Your receipt is on its way to your email…'}
        </div>
      ) : null}

      {/* CTA links */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/programs"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-red text-white text-sm font-bold hover:bg-brand-red-dark transition-colors shadow-md"
        >
          <FiHeart className="w-4 h-4" />
          See Our Initiatives
        </Link>
        <Link
          href="/get-involved"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 border-brand-navy text-brand-navy text-sm font-bold hover:bg-brand-navy hover:text-white transition-colors"
        >
          Volunteer With Us
          <FiArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <p className="mt-8 text-xs text-gray-400">
        Please check your inbox (and spam folder) for your receipt. If you have any questions, please{' '}
        <Link href="/contact" className="underline hover:text-brand-red">contact us</Link>.
      </p>
    </motion.div>
  );
}
