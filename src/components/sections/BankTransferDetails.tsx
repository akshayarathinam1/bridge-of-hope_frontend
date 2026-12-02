'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiCheck, FiCheckCircle, FiChevronDown, FiCopy } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa6';
import { apiMutate } from '@/lib/api';
import { BANK_DETAILS } from '@/lib/payments';
import UpiQrCard from '@/components/sections/UpiQrCard';
import type { BankReferenceResponse } from '@/types/api';

const WHATSAPP_NUMBER = '919884935959';
const UTR_PATTERN = /^[A-Za-z0-9\s-]{6,64}$/;

function CopyRow({
  label,
  value,
  mono = true,
  highlight = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMsgRef = useRef('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!value) return null;

  const copy = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(value);
      setCopiedState('copied');
      const msg = lastMsgRef.current === 'Copied' ? 'Copied\u00A0' : 'Copied';
      lastMsgRef.current = msg;
      setLiveMessage(msg);
    } catch {
      setCopiedState('failed');
      const msg = lastMsgRef.current === 'Copy failed' ? 'Copy failed\u00A0' : 'Copy failed';
      lastMsgRef.current = msg;
      setLiveMessage(msg);
    }
    timerRef.current = setTimeout(() => {
      setCopiedState('idle');
      setLiveMessage('');
    }, 2000);
  };

  return (
    <div
      className={
        'flex items-center justify-between gap-3 px-3.5 py-2.5 ' +
        (highlight ? 'bg-brand-orange-light border border-brand-orange/30 rounded-xl' : '')
      }
    >
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">{label}</p>
        <p className={`text-sm font-bold text-brand-black break-all ${mono ? 'font-mono tracking-wide' : ''}`}>
          {value}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span role="status" className="sr-only">
          {liveMessage}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label}`}
          className="min-h-[36px] min-w-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-bold text-gray-600 hover:border-[#222A59] hover:text-[#222A59] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222A59]"
        >
          {copiedState === 'copied' ? (
            <FiCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <FiCopy className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{copiedState === 'copied' ? 'Copied' : copiedState === 'failed' ? 'Failed' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Shown after a pre-Razorpay donation pledge is recorded: clickable Kotak UPI QR
 * + UPI app deep links, reference code, expandable bank details, and optional UTR
 * submission so an admin can confirm and issue the receipt.
 */
export default function BankTransferDetails({
  donationId,
  referenceCode,
  amountInr,
  programName,
  showDoneButton = true,
  initialUtrSubmitted = false,
}: {
  donationId: string;
  referenceCode: string;
  amountInr: number;
  programName: string;
  /** Hide "I've made the payment" where the donor already is on the thank-you page. */
  showDoneButton?: boolean;
  initialUtrSubmitted?: boolean;
}) {
  const router = useRouter();
  const utrInputId = useId();
  const utrHelpId = useId();

  const [utr, setUtr] = useState('');
  const [utrError, setUtrError] = useState('');
  const [utrSaving, setUtrSaving] = useState(false);
  const [utrSaved, setUtrSaved] = useState(initialUtrSubmitted);

  const amountLabel = `₹${amountInr.toLocaleString('en-IN')}`;
  const hasBankAccount = Boolean(BANK_DETAILS.accountNumber && BANK_DETAILS.ifsc);
  const thankYouUrl = `/donate/thank-you?donation_id=${donationId}`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Bridge of Hope! I have donated ${amountLabel} for ${programName}. Reference: ${referenceCode}${utr ? `, UTR: ${utr.trim()}` : ''}`,
  )}`;

  const handleUtrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = utr.trim();
    if (!UTR_PATTERN.test(cleaned)) {
      setUtrError('Enter the 6–64 character UTR / UPI transaction ID (letters and numbers only).');
      return;
    }
    setUtrSaving(true);
    setUtrError('');
    const { data, status } = await apiMutate<BankReferenceResponse>(
      `/donations/${donationId}/bank-reference/`,
      { utr: cleaned },
      'POST',
    );
    setUtrSaving(false);
    if (status === 429) {
      setUtrError('Too many attempts. Please wait a moment and try again.');
    } else if (!data.success) {
      setUtrError(data.message ?? "We couldn't save your transaction ID. Please try again.");
    } else {
      setUtrSaved(true);
    }
  };

  return (
    <motion.div
      key="bank-details"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand-red mb-1">
          Complete your donation
        </p>
        <p className="text-sm text-gray-600 leading-relaxed">
          Pay <span className="font-bold text-brand-black">{amountLabel}</span> for{' '}
          <span className="font-semibold text-brand-black">{programName}</span> using the UPI QR code or bank details below.
        </p>
      </div>

      {/* Reference code */}
      <CopyRow label="Reference — add this in payment remarks / note" value={referenceCode} highlight />

      {/* Clickable Kotak UPI QR & App Launchers */}
      <UpiQrCard amountInr={amountInr} referenceCode={referenceCode} />

      {/* Bank account fallback (collapsible to keep QR front-and-center) */}
      {hasBankAccount && (
        <details className="group rounded-2xl border border-gray-200 bg-gray-50">
          <summary className="cursor-pointer list-none px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-gray-600 flex items-center justify-between">
            <span>Or transfer by NEFT / IMPS / RTGS</span>
            <FiChevronDown className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-gray-200 divide-y divide-gray-200">
            <CopyRow label="Account name" value={BANK_DETAILS.accountName} mono={false} />
            <CopyRow label="Account number" value={BANK_DETAILS.accountNumber} />
            <CopyRow label="IFSC" value={BANK_DETAILS.ifsc} />
            <CopyRow label="Bank" value={[BANK_DETAILS.bankName, BANK_DETAILS.branch].filter(Boolean).join(', ')} mono={false} />
            <CopyRow label="Account type" value={BANK_DETAILS.accountType} mono={false} />
          </div>
        </details>
      )}

      {!hasBankAccount && !BANK_DETAILS.upiId && (
        <div className="flex items-center gap-2 text-sm text-brand-navy bg-brand-orange-light border border-brand-orange/30 rounded-xl px-4 py-3">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Our payment details are being updated. Please message us on WhatsApp and we&apos;ll share them right away.</span>
        </div>
      )}

      {/* Optional UTR / UPI Transaction ID submission */}
      <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4">
        {utrSaved ? (
          <div role="status" className="flex items-start gap-2.5 text-xs text-emerald-800">
            <FiCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold">Transaction ID received</p>
              <p className="text-emerald-700 mt-0.5">
                Thank you! We&apos;ll match your payment and email your receipt within 1–2 working days.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUtrSubmit} noValidate className="space-y-2.5">
            <label htmlFor={utrInputId} className="block text-[11px] font-extrabold uppercase tracking-widest text-gray-500">
              Already paid? Enter UPI Ref / UTR <span className="font-medium normal-case tracking-normal text-gray-400">(optional)</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id={utrInputId}
                type="text"
                value={utr}
                onChange={(e) => {
                  setUtr(e.target.value);
                  if (utrError) setUtrError('');
                }}
                placeholder="e.g. 412345678901"
                maxLength={64}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={utrError ? true : undefined}
                aria-describedby={utrHelpId}
                className={
                  'flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border bg-white text-base sm:text-sm font-mono text-gray-800 placeholder:text-gray-400 outline-none transition-colors ' +
                  (utrError
                    ? 'border-red-300 focus:border-red-400'
                    : 'border-gray-200 focus:border-[#222A59]')
                }
              />
              <button
                type="submit"
                disabled={utrSaving || !utr.trim()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#222A59] text-white text-xs font-bold hover:bg-[#192045] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {utrSaving ? 'Saving…' : 'Submit UTR'}
              </button>
            </div>
            <p id={utrHelpId} aria-live="polite" className={`text-xs ${utrError ? 'text-red-600' : 'text-gray-500'}`}>
              {utrError || 'Helps our team confirm your payment and send your receipt faster.'}
            </p>
          </form>
        )}
      </div>

      <div className="space-y-3">
        {showDoneButton && (
          <button
            type="button"
            onClick={() => router.push(thankYouUrl)}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-red text-white text-sm font-bold shadow-[0_4px_16px_rgba(217,38,38,0.28)] hover:bg-brand-red-dark transition-all duration-200 cursor-pointer"
          >
            I&apos;ve Completed the Payment
          </button>
        )}
        <div className="flex justify-center text-xs">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <FaWhatsapp className="w-4 h-4" aria-hidden="true" />
            Questions? Share screenshot on WhatsApp
          </a>
        </div>
      </div>

      <p className="text-center text-[11px] text-gray-400 leading-relaxed">
        Your receipt will be emailed once we confirm the payment (usually within 1–2 working days).
      </p>
    </motion.div>
  );
}
