'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FiHeart,
  FiEye,
  FiArrowRight,
  FiLock,
  FiAlertCircle,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import SectionLabel from '@/components/ui/SectionLabel';
import { apiMutate } from '@/lib/api';
import { friendlyPaymentError, NETWORK_ERROR_MESSAGE, VERIFY_ERROR_MESSAGE } from '@/lib/paymentErrors';
import { isValidEmail, rememberReceiptEmail, suggestEmailFix } from '@/lib/emailCheck';
import { lettersOnly, phoneOnly, PHONE_PATTERN, PHONE_TITLE } from '@/lib/inputFilters';
import { FUNDRAISER_ICONS } from '@/lib/initiatives';
import { isBankTransferMode } from '@/lib/payments';
import BankTransferDetails from '@/components/sections/BankTransferDetails';
import UpdatesConsent from '@/components/ui/UpdatesConsent';
import UpiQrCard from '@/components/sections/UpiQrCard';
import {
  BLIND_CAMPAIGN_SLUG,
  CAMPAIGN_PERIOD,
  DEFAULT_AMOUNT,
  DONATION_NOTE,
  FUNDRAISERS,
  HERO_SUBLINE,
  PRESET_AMOUNTS as PRESETS,
  giftLabelFor,
} from '@/lib/campaign';
import type { BankTransferResponse, CreateOrderResponse, VerifyResponse } from '@/types/api';

/* ─── Program Data ──────────────────────────────────────────────────────── */

interface Cause {
  key: string;
  label: string;
  icon: IconType;
  heading: string;
  tagline: string;
  description: string;
  programHref: string;
  campaignSlug: string;
}

/* Only the blind children campaign takes donations now; the other programmes are plans (see /programs). */
const programs: Cause[] = [
  {
    key: 'blind-children',
    label: 'Blind Children Campaign',
    icon: FiHeart,
    heading: 'Light up a blind child’s classroom',
    tagline: 'Help a blind child learn by touch.',
    description: HERO_SUBLINE,
    programHref: '/programs/blind-children',
    campaignSlug: BLIND_CAMPAIGN_SLUG,
  },
  ...FUNDRAISERS.map((f) => ({
    key: f.slug,
    label: f.label,
    icon: FUNDRAISER_ICONS[f.slug] ?? FiEye,
    heading: f.title,
    tagline: `Helping blind children ${CAMPAIGN_PERIOD}.`,
    description: f.reason,
    programHref: '/programs/blind-children',
    campaignSlug: f.slug,
  })),
];


/* ─── Donation Form ──────────────────────────────────────────────────────── */

function DonationForm({
  campaignSlug,
  programName,
}: {
  /** Backend campaign slug; differs from the page's ?cause= key for some programs. */
  campaignSlug: string;
  programName: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState(DEFAULT_AMOUNT);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [wantsUpdates, setWantsUpdates] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bankDonation, setBankDonation] = useState<{ id: string; reference: string; amount: number } | null>(null);
  const [payView, setPayView] = useState<'receipt' | 'quick-qr'>('receipt');

  const amount = custom ? parseInt(custom) || 0 : selected;
  const emailValid = isValidEmail(email);
  const emailSuggestion = emailValid ? suggestEmailFix(email) : null;
  const showEmailError = emailTouched && email.length > 0 && !emailValid;
  const displayAmount = amount > 0 ? `₹${amount.toLocaleString('en-IN')}` : '₹—';

  const handlePreset = (val: number) => { setSelected(val); setCustom(''); };
  const handleCustom = (val: string) => { setCustom(val.replace(/\D/g, '')); setSelected(0); };

  /** Temporary launch flow: record the pledge, then show our bank details. */
  const recordBankTransfer = async () => {
    const { data, status } = await apiMutate<BankTransferResponse>(
      '/donations/bank-transfer/',
      {
        full_name: name,
        email: email.trim(),
        phone: phone || undefined,
        amount,
        campaign_slug: campaignSlug,
        wants_updates: wantsUpdates,
      },
      'POST',
      { 'Idempotency-Key': crypto.randomUUID() },
    );
    setLoading(false);
    if (status === 429) {
      setError('Too many attempts. Please wait a moment and try again.');
    } else if (!data.success) {
      setError(data.message ?? "We couldn't record your donation. Please try again.");
    } else {
      rememberReceiptEmail(email.trim());
      setBankDonation({ id: data.donation_id, reference: data.reference_code, amount: data.amount_paise / 100 });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !name || !email) return;
    if (!emailValid) {
      setEmailTouched(true);
      return;
    }
    setLoading(true);
    setError('');

    if (isBankTransferMode) {
      await recordBankTransfer();
      return;
    }

    try {
      /* ── Step 1: Create order ──────────────────────────────────────── */
      const idempotencyKey = crypto.randomUUID();
      const { data: order, status: orderStatus } = await apiMutate<CreateOrderResponse>(
        '/donations/create-order/',
        {
          full_name: name,
          email: email.trim(),
          phone: phone || undefined,
          amount,
          campaign_slug: campaignSlug,
          wants_updates: wantsUpdates,
        },
        'POST',
        { 'Idempotency-Key': idempotencyKey },
      );

      if (orderStatus === 429) {
        setError('Too many attempts. Please wait a moment and try again.');
        setLoading(false);
        return;
      }
      if (!order.success) {
        setError(order.message ?? "We couldn't start your payment. You haven't been charged. Please try again.");
        setLoading(false);
        return;
      }

      /* ── Step 2: Open Razorpay modal ──────────────────────────────── */
      const rzp = new window.Razorpay({
        key: order.razorpay_key_id,
        order_id: order.razorpay_order_id!,
        amount: order.amount_paise,
        currency: 'INR',
        name: 'Bridge of Hope Foundation',
        description: `Donation – ${programName}`,
        prefill: {
          name: order.donor.name,
          email: order.donor.email,
          contact: order.donor.phone ?? phone,
        },
        theme: { color: '#D92626' },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (response) => {
          /* ── Step 3: Verify payment ──────────────────────────────── */
          try {
            const { data: verify } = await apiMutate<VerifyResponse>(
              '/donations/verify/',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            );
            if (verify.success) {
              rememberReceiptEmail(order.donor.email ?? email);
              router.push(`/donate/thank-you?donation_id=${verify.donation_id ?? order.donation_id}`);
            } else {
              setError(verify.message ?? VERIFY_ERROR_MESSAGE);
              setLoading(false);
            }
          } catch {
            setError(VERIFY_ERROR_MESSAGE);
            setLoading(false);
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        setError(friendlyPaymentError(resp));
        setLoading(false);
      });
      rzp.open();
    } catch {
      setError(NETWORK_ERROR_MESSAGE);
      setLoading(false);
    }
  };

  if (bankDonation) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-8">
        <BankTransferDetails
          donationId={bankDonation.id}
          referenceCode={bankDonation.reference}
          amountInr={bankDonation.amount}
          programName={programName}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-8 space-y-6">
      {isBankTransferMode && (
        <div
          role="tablist"
          aria-label="Donation payment options"
          className="grid grid-cols-2 gap-1.5 rounded-2xl bg-gray-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={payView === 'receipt'}
            onClick={() => setPayView('receipt')}
            className={
              'min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ' +
              (payView === 'receipt'
                ? 'bg-white text-[#222A59] border border-gray-200'
                : 'text-gray-600 hover:text-gray-900')
            }
          >
            Donate &amp; Get Receipt
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={payView === 'quick-qr'}
            onClick={() => setPayView('quick-qr')}
            className={
              'min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ' +
              (payView === 'quick-qr'
                ? 'bg-white text-[#222A59] border border-gray-200'
                : 'text-gray-600 hover:text-gray-900')
            }
          >
            Quick QR Pay
          </button>
        </div>
      )}

      {isBankTransferMode && payView === 'quick-qr' ? (
        <div role="tabpanel" className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-brand-black mb-3">
              Amount <span className="font-normal text-gray-500">(optional)</span>
            </p>
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              {PRESETS.map((val) => (
                <button
                  key={val} type="button" onClick={() => handlePreset(val)}
                  className={
                    'min-h-[44px] py-2.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ' +
                    (selected === val && !custom
                      ? 'bg-[#222A59] border-[#222A59] text-white'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-gray-500')
                  }
                >
                  ₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold select-none">₹</span>
              <input
                type="text" inputMode="numeric" placeholder="Custom amount (or leave blank)"
                aria-label="Custom amount in rupees (optional)"
                value={custom} onChange={(e) => handleCustom(e.target.value)}
                className="w-full min-h-[44px] pl-8 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#222A59] focus:bg-white focus:ring-2 focus:ring-[#222A59]/10 outline-none transition-all duration-200"
              />
            </div>
          </div>

          <UpiQrCard amountInr={amount > 0 ? amount : undefined} />

          <div className="rounded-xl bg-brand-orange-light border border-brand-orange/30 px-3.5 py-2.5 text-xs text-brand-navy flex items-center justify-between gap-3">
            <span>Want a receipt emailed to you?</span>
            <button
              type="button"
              onClick={() => setPayView('receipt')}
              className="font-bold text-[#222A59] underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              Use receipt form
            </button>
          </div>
        </div>
      ) : (
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div>
          <p className="text-sm font-semibold text-brand-black mb-3">Amount</p>
          <div className="grid grid-cols-2 gap-2.5 mb-3">
            {PRESETS.map((val) => (
              <button
                key={val} type="button" onClick={() => handlePreset(val)}
                className={
                  'min-h-[44px] py-2.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ' +
                  (selected === val && !custom
                    ? 'bg-[#222A59] border-[#222A59] text-white'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-gray-500')
                }
              >
                ₹{val.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold select-none">₹</span>
            <input
              type="text" inputMode="numeric" placeholder="Custom amount"
              aria-label="Custom amount in rupees"
              value={custom} onChange={(e) => handleCustom(e.target.value)}
              className="w-full pl-8 pr-4 py-3 rounded-lg border border-gray-300 bg-white text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#222A59] focus:bg-white focus:ring-2 focus:ring-[#222A59]/10 outline-none transition-all duration-200"
            />
          </div>
          <p className="mt-2 text-xs text-gray-600">Every amount goes towards the cause you choose.</p>
          {!custom && giftLabelFor(selected) && (
            <p className="mt-2 text-xs font-semibold text-gray-700">Gives: {giftLabelFor(selected)}</p>
          )}
        </div>

        <div className="border-t border-gray-100" />

        <div className="space-y-4">
          <p className="text-sm text-gray-700">Want a receipt? Add your name and email, and we will email it once we confirm your payment.</p>
          {[
            { id: 'donor-name', label: 'Full Name', required: true, type: 'text', value: name, setter: setName, placeholder: 'Your full name', autoComplete: 'name' },
            { id: 'donor-email', label: 'Email Address', required: true, type: 'email', value: email, setter: setEmail, placeholder: 'you@example.com', autoComplete: 'email' },
            { id: 'donor-phone', label: 'Phone', required: false, type: 'tel', value: phone, setter: setPhone, placeholder: '+91 98765 43210', autoComplete: 'tel' },
          ].map((field) => (
            <div key={field.label}>
              <label htmlFor={field.id} className="block text-sm font-semibold text-brand-black mb-1.5">
                {field.label}
                {field.required
                  ? <span className="text-brand-red"> *</span>
                  : <span className="text-gray-500 font-normal"> (optional)</span>
                }
              </label>
              <input
                id={field.id}
                type={field.type} required={field.required}
                value={field.value}
                onChange={(e) => field.setter(field.type === 'text' ? lettersOnly(e.target.value) : field.type === 'tel' ? phoneOnly(e.target.value) : e.target.value)}
                inputMode={field.type === 'tel' ? 'tel' : undefined}
                pattern={field.type === 'tel' ? PHONE_PATTERN : undefined}
                title={field.type === 'tel' ? PHONE_TITLE : undefined}
                maxLength={field.type === 'text' ? 200 : undefined}
                onBlur={field.type === 'email' ? () => setEmailTouched(true) : undefined}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                aria-invalid={field.type === 'email' && showEmailError ? true : undefined}
                aria-describedby={field.type === 'email' ? 'donor-email-help' : undefined}
                className={
                  'w-full px-4 py-3 rounded-lg border bg-white text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:ring-2 outline-none transition-all duration-200 ' +
                  (field.type === 'email' && showEmailError
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                    : 'border-gray-300 focus:border-[#222A59] focus:ring-[#222A59]/10')
                }
              />
              {field.type === 'email' && (
                <div id="donor-email-help" className="mt-1.5 text-xs" aria-live="polite">
                  {showEmailError ? (
                    <p className="text-red-600">Please enter a valid email address, like name@example.com.</p>
                  ) : emailSuggestion ? (
                    <p className="text-brand-navy">
                      Did you mean{' '}
                      <button
                        type="button"
                        onClick={() => setEmail(emailSuggestion)}
                        className="font-semibold underline underline-offset-2 hover:text-brand-orange cursor-pointer"
                      >
                        {emailSuggestion}
                      </button>
                      ?
                    </p>
                  ) : (
                    <p className="text-gray-500">
                      {isBankTransferMode
                        ? 'Your receipt will be emailed here once we confirm your payment.'
                        : 'Your receipt will be emailed here right after payment.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
          <UpdatesConsent checked={wantsUpdates} onChange={setWantsUpdates} />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!amount || !name || !emailValid || loading}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-red text-white text-base font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Processing…
            </span>
          ) : (
            <>
              <span>Give {displayAmount} for {programName}</span>
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-500">
          <FiLock className="w-3 h-3" />
          <span>{isBankTransferMode ? 'UPI QR · GPay / PhonePe / Paytm' : 'Secure'}</span>
        </p>
        <p className="text-center text-xs text-gray-500">{DONATION_NOTE}</p>
      </form>
      )}
    </div>
  );
}

/* ─── Main Page Client Component ──────────────────────────────────────────── */

export default function DonatePageClient() {
  const searchParams = useSearchParams();
  const causeParam = searchParams.get('cause');
  const validKey =
    causeParam && programs.some((p) => p.key === causeParam)
      ? causeParam
      : 'blind-children';

  /* The gift comes from ?cause= (a gift card link); anything else shows the whole campaign. */
  const activeKey = validKey;

  const active = programs.find((p) => p.key === activeKey)!;

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="container-site grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: what the gift is for. */}
        <div className="lg:col-span-5">
          <SectionLabel>Blind Children Campaign</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-brand-black leading-tight mb-4">
            {active.heading}
          </h2>
          <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6">
            {active.description}
          </p>
          <Link
            href={active.programHref}
            className="inline-flex items-center gap-2 text-base font-semibold text-brand-black underline-offset-4 hover:underline"
          >
            About the campaign
            <FiArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <p className="mt-8 pt-6 border-t border-gray-200 text-sm text-gray-600 leading-relaxed">
            Education, elder care, orphan care, medical help and social service are coming later.{' '}
            <Link href="/programs" className="font-semibold text-brand-black underline underline-offset-4">
              Read our plans
            </Link>
          </p>
        </div>

        {/* Right: the form, kept in view while the left side scrolls on wide screens. */}
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <DonationForm key={active.key} campaignSlug={active.campaignSlug} programName={active.label} />
        </div>
      </div>
    </section>
  );
}
