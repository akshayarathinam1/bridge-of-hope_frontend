'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { FiCheck, FiCopy, FiExternalLink, FiInfo, FiSmartphone } from 'react-icons/fi';
import {
  BANK_DETAILS,
  PAYMENT_LINK,
  PAYMENT_QR_IMAGE,
  getQrRedirectTarget,
  type UpiAppOption,
  upiAppLinks,
} from '@/lib/payments';

/** Brand logos of the supported UPI apps (sources in public/assets/CREDITS.md). Width/height keep each file's own shape. */
const APP_LOGOS: Record<UpiAppOption['id'], { src: string; width: number; height: number; className: string }> = {
  gpay: { src: '/assets/payments/google-pay.svg', width: 64, height: 24, className: 'h-[22px]' },
  phonepe: { src: '/assets/payments/phonepe.svg', width: 230, height: 70, className: 'h-[22px]' },
  paytm: { src: '/assets/payments/paytm.svg', width: 168, height: 53, className: 'h-[18px]' },
};

/**
 * Displays the foundation's Kotak UPI QR code as a clickable card that redirects
 * to the configured payment link or UPI payment apps, plus one-tap app launchers,
 * a desktop scan fallback notice, and an accessible UPI ID copy control.
 */
export default function UpiQrCard({
  amountInr,
  referenceCode,
  compact = false,
}: {
  amountInr?: number;
  referenceCode?: string;
  compact?: boolean;
}) {
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [desktopHint, setDesktopHint] = useState(false);
  const [liveMessage, setLiveMessage] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef('');
  const upiValueId = useId();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const target = getQrRedirectTarget(amountInr, referenceCode);
  const apps = upiAppLinks(amountInr, referenceCode);
  const amountLabel = amountInr && amountInr > 0 ? `₹${amountInr.toLocaleString('en-IN')}` : null;

  const announce = (msg: string) => {
    const next = msg === lastAnnouncementRef.current ? `${msg}\u00A0` : msg;
    lastAnnouncementRef.current = next;
    setLiveMessage(next);
  };

  const handleCopyUpi = async () => {
    if (!BANK_DETAILS.upiId) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(BANK_DETAILS.upiId);
      setCopiedState('copied');
      announce('Copied');
    } catch {
      setCopiedState('failed');
      announce('Copy failed');
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedState('idle');
      setLiveMessage('');
    }, 2000);
  };

  /**
   * When clicking a `upi://` (or app-specific) URI on a desktop browser, nothing
   * switches away from the page. If the tab is still visible after 700ms, show a
   * clear inline hint telling the donor to scan the QR on their phone.
   */
  const handleUpiLaunch = (isExternalWeb: boolean) => {
    if (isExternalWeb) return;
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        setDesktopHint(true);
      }
    }, 700);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-gradient-to-b from-slate-50/90 to-white p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#222A59]">
            Scan or Tap QR to Pay
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {BANK_DETAILS.accountName || 'Bridge of Hope Foundation'} · Kotak UPI
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Image src="/assets/payments/upi.svg" alt="UPI" width={131} height={46} className="h-6 w-auto" />
          {amountLabel && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#222A59] text-white text-xs font-extrabold tabular-nums">
              {amountLabel}
            </span>
          )}
        </div>
      </div>

      {/* Clickable QR Card */}
      <div className="flex flex-col items-center">
        {target ? (
          <a
            href={target.href}
            target={target.isExternalWeb ? '_blank' : undefined}
            rel={target.isExternalWeb ? 'noopener noreferrer' : undefined}
            onClick={() => handleUpiLaunch(target.isExternalWeb)}
            aria-label={
              target.isExternalWeb
                ? `Open payment link${amountLabel ? ` for ${amountLabel}` : ''}`
                : `Pay${amountLabel ? ` ${amountLabel}` : ''} in your UPI payment app`
            }
            className="group relative flex flex-col items-center rounded-2xl border-2 border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-brand-red hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222A59]"
          >
            <div className={`relative overflow-hidden rounded-xl bg-white ${compact ? 'w-44 h-44' : 'w-48 h-48 sm:w-52 sm:h-52'}`}>
              <Image
                src={PAYMENT_QR_IMAGE}
                alt="Kotak Mahindra Bank UPI QR code for Bridge of Hope Foundation"
                fill
                sizes="208px"
                className="object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                priority
              />
            </div>

            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-red px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-colors group-hover:bg-brand-red-dark">
              {target.isExternalWeb ? (
                <>
                  <span>Open Payment Link</span>
                  <FiExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <FiSmartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tap QR to Open UPI App</span>
                </>
              )}
            </span>
          </a>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-3.5">
            <div className={`relative overflow-hidden rounded-xl bg-white ${compact ? 'w-44 h-44' : 'w-48 h-48'}`}>
              <Image
                src={PAYMENT_QR_IMAGE}
                alt="Kotak Mahindra Bank UPI QR code for Bridge of Hope Foundation"
                fill
                sizes="192px"
                className="object-contain"
              />
            </div>
          </div>
        )}

        <p className="mt-2.5 text-center text-[11px] text-gray-500">
          {PAYMENT_LINK
            ? 'Scan with any UPI app or click the QR code to go to the payment page.'
            : 'Scan with GPay, PhonePe, Paytm, or BHIM — or tap the QR on mobile to pay directly.'}
        </p>
      </div>

      {/* Desktop fallback notice when upi:// has no desktop OS handler */}
      {desktopHint && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/90 px-3.5 py-2.5 text-xs text-blue-900"
        >
          <FiInfo className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div className="leading-relaxed">
            <p className="font-bold">Using a computer?</p>
            <p className="text-blue-800">
              Desktop browsers can&apos;t open mobile UPI apps directly. Open GPay, PhonePe, Paytm, or BHIM on your phone and scan the QR code above, or pay to{' '}
              <span className="font-mono font-semibold">{BANK_DETAILS.upiId}</span>.
            </p>
          </div>
        </div>
      )}

      {/* Quick UPI App Launchers */}
      {apps.length > 0 && (
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2 text-center">
            {PAYMENT_LINK ? 'Or open a UPI app directly' : 'Choose your payment app'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {apps.map((app) => (
              <a
                key={app.id}
                href={app.href}
                onClick={() => handleUpiLaunch(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-1 py-2 hover:border-[#222A59] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222A59]"
              >
                <Image
                  src={APP_LOGOS[app.id].src}
                  alt={app.label}
                  width={APP_LOGOS[app.id].width}
                  height={APP_LOGOS[app.id].height}
                  className={`w-auto max-w-full object-contain ${APP_LOGOS[app.id].className}`}
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Copyable UPI ID row */}
      {BANK_DETAILS.upiId && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">UPI ID</p>
            <p id={upiValueId} className="text-sm font-bold font-mono tracking-wide text-brand-black break-all">
              {BANK_DETAILS.upiId}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span role="status" className="text-[11px] font-semibold text-emerald-700">
              {liveMessage}
            </span>
            <button
              type="button"
              onClick={handleCopyUpi}
              aria-label={`Copy UPI ID ${BANK_DETAILS.upiId}`}
              className="min-h-[36px] min-w-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-bold text-gray-700 hover:border-[#222A59] hover:text-[#222A59] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222A59]"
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
      )}
    </div>
  );
}
