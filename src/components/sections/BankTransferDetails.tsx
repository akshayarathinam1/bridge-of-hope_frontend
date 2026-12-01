'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiCheck, FiCopy, FiSmartphone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa6';
import { BANK_DETAILS, upiPayLink } from '@/lib/payments';

const WHATSAPP_NUMBER = '919884935959';

function CopyRow({ label, value, mono = true, highlight = false }: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard blocked: the value is still visible to copy by hand */
    }
  };

  return (
    <div
      className={
        'flex items-center justify-between gap-3 px-3.5 py-2.5 ' +
        (highlight ? 'bg-amber-50 border border-amber-200 rounded-xl' : '')
      }
    >
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">{label}</p>
        <p className={`text-sm font-bold text-brand-black break-all ${mono ? 'font-mono tracking-wide' : ''}`}>
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-bold text-gray-600 hover:border-[#222A59] hover:text-[#222A59] transition-colors cursor-pointer"
      >
        {copied ? <FiCheck className="w-3.5 h-3.5 text-emerald-600" /> : <FiCopy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/**
 * Shown after a bank-transfer donation is recorded: our bank / UPI details, the
 * reference code to put in the remarks. No proof step: the team matches the
 * transfer in the bank statement by reference code and amount.
 */
export default function BankTransferDetails({
  donationId,
  referenceCode,
  amountInr,
  programName,
  showDoneButton = true,
}: {
  donationId: string;
  referenceCode: string;
  amountInr: number;
  programName: string;
  /** Hide "I've made the transfer" where the donor already is on the thank-you page. */
  showDoneButton?: boolean;
}) {
  const router = useRouter();

  const amountLabel = `₹${amountInr.toLocaleString('en-IN')}`;
  const upiLink = upiPayLink(amountInr, referenceCode);
  const hasBankAccount = Boolean(BANK_DETAILS.accountNumber && BANK_DETAILS.ifsc);
  const thankYouUrl = `/donate/thank-you?donation_id=${donationId}`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Bridge of Hope! I have made a bank transfer of ${amountLabel} for ${programName}. Reference: ${referenceCode}`,
  )}`;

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
          Complete your donation by bank transfer
        </p>
        <p className="text-sm text-gray-600 leading-relaxed">
          Please transfer <span className="font-bold text-brand-black">{amountLabel}</span> for{' '}
          <span className="font-semibold text-brand-black">{programName}</span> using the details below.
        </p>
      </div>

      {/* Reference code */}
      <CopyRow label="Reference — add this in the payment remarks / note" value={referenceCode} highlight />

      {/* Bank account */}
      {hasBankAccount && (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 divide-y divide-gray-200">
          <CopyRow label="Account name" value={BANK_DETAILS.accountName} mono={false} />
          <CopyRow label="Account number" value={BANK_DETAILS.accountNumber} />
          <CopyRow label="IFSC" value={BANK_DETAILS.ifsc} />
          <CopyRow label="Bank" value={[BANK_DETAILS.bankName, BANK_DETAILS.branch].filter(Boolean).join(', ')} mono={false} />
          <CopyRow label="Account type" value={BANK_DETAILS.accountType} mono={false} />
        </div>
      )}

      {/* UPI */}
      {BANK_DETAILS.upiId && (
        <div className="rounded-2xl border border-gray-200 bg-gray-50">
          <CopyRow label={hasBankAccount ? 'Or pay by UPI' : 'UPI ID'} value={BANK_DETAILS.upiId} />
          {upiLink && (
            <div className="px-3.5 pb-3 sm:hidden">
              <a
                href={upiLink}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#222A59] text-white text-xs font-bold"
              >
                <FiSmartphone className="w-4 h-4" />
                Pay {amountLabel} with a UPI app
              </a>
            </div>
          )}
        </div>
      )}

      {!hasBankAccount && !BANK_DETAILS.upiId && (
        <div className="flex items-center gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>Our bank details are being updated. Please message us on WhatsApp and we&apos;ll share them right away.</span>
        </div>
      )}

      <div className="border-t border-gray-100" />

      <div className="space-y-3">
        {showDoneButton && (
          <button
            type="button"
            onClick={() => router.push(thankYouUrl)}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-red text-white text-sm font-bold shadow-[0_4px_16px_rgba(217,38,38,0.28)] hover:bg-brand-red-dark transition-all duration-200 cursor-pointer"
          >
            I&apos;ve made the transfer
          </button>
        )}
        <div className="flex justify-center text-xs">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <FaWhatsapp className="w-4 h-4" />
            Questions? WhatsApp us
          </a>
        </div>
      </div>

      <p className="text-center text-[11px] text-gray-400 leading-relaxed">
        Your 80G receipt will be emailed once we confirm the transfer (usually within 1–2 working days).
      </p>
    </motion.div>
  );
}
