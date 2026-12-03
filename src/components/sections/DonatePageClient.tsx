'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBookOpen,
  FiHome,
  FiHeart,
  FiActivity,
  FiEye,
  FiUsers,
  FiArrowUpRight,
  FiLock,
  FiAlertCircle,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { DeadlineNote } from '@/components/CampaignDeadline';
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
  {
    key: 'education',
    label: 'Education',
    icon: FiBookOpen,
    heading: 'Support Education',
    tagline: 'Every Child Deserves a Chance to Learn.',
    description:
      'Education opens doors to opportunity, confidence, and a brighter future. We aim to support children in accessing learning opportunities and building a strong foundation for life.',
    programHref: '/programs/education',
    campaignSlug: 'education',
  },
  {
    key: 'orphanage',
    label: 'Child Care',
    icon: FiHome,
    heading: 'Support Child Care',
    tagline: 'Every Child Deserves Care and Compassion.',
    description:
      'Every child deserves to feel safe, valued, and supported. We aim to support children in need by focusing on their well-being, essential needs, and opportunities for a better future.',
    programHref: '/programs/child-orphan-care',
    campaignSlug: 'child-orphan-care',
  },
  {
    key: 'old-age',
    label: 'Elderly Care',
    icon: FiHeart,
    heading: 'Support Elderly Care',
    tagline: 'Every Elder Deserves Dignity and Respect.',
    description:
      'Older adults deserve care, comfort, and companionship. We aim to support elderly people in need and promote a life filled with dignity, respect, and compassion.',
    programHref: '/programs/elderly-care',
    campaignSlug: 'elderly-care',
  },
  {
    key: 'medical',
    label: 'Medical Support',
    icon: FiActivity,
    heading: 'Support Medical Care',
    tagline: 'Healthcare Is a Need, Not a Privilege.',
    description:
      'Access to healthcare can make a meaningful difference in people’s lives. We aim to support individuals and families facing medical difficulties through essential assistance and community health initiatives.',
    programHref: '/programs/medical-support',
    campaignSlug: 'medical-support',
  },
  {
    key: 'social-services',
    label: 'Social Service',
    icon: FiUsers,
    heading: 'Support Social Service',
    tagline: 'A Small Act of Kindness Can Create Lasting Change.',
    description:
      'A helping hand can bring hope when it matters most. Through social service, we aim to support individuals and families facing challenges and contribute to stronger, more caring communities.',
    programHref: '/programs/social-services',
    campaignSlug: 'social-services',
  },
];

const isBlindGift = (key: string) => FUNDRAISERS.some((f) => f.slug === key);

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
      <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_4px_40px_-8px_rgba(0,0,0,0.10)] p-7 sm:p-8">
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
    <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_4px_40px_-8px_rgba(0,0,0,0.10)] p-6 sm:p-8 space-y-6">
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
                ? 'bg-white text-[#222A59] shadow-sm'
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
                ? 'bg-white text-[#222A59] shadow-sm'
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
            <p className="text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-3">
              Select amount <span className="font-medium normal-case tracking-normal text-gray-400">(optional)</span>
            </p>
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              {PRESETS.map((val) => (
                <button
                  key={val} type="button" onClick={() => handlePreset(val)}
                  className={
                    'min-h-[44px] py-2.5 rounded-2xl text-sm font-bold border-2 transition-all duration-200 cursor-pointer ' +
                    (selected === val && !custom
                      ? 'bg-[#222A59] border-[#222A59] text-white shadow-md scale-[1.02]'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400')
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
                className="w-full min-h-[44px] pl-8 pr-4 py-2.5 rounded-2xl border border-gray-200 bg-gray-50 text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#222A59] focus:bg-white focus:ring-2 focus:ring-[#222A59]/10 outline-none transition-all duration-200"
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
      <motion.form
        key="form"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-3">Choose an amount that feels right for you</p>
          <div className="grid grid-cols-2 gap-2.5 mb-3">
            {PRESETS.map((val) => (
              <button
                key={val} type="button" onClick={() => handlePreset(val)}
                className={
                  'py-3 rounded-2xl text-sm font-bold border-2 transition-all duration-200 cursor-pointer ' +
                  (selected === val && !custom
                    ? 'bg-[#222A59] border-[#222A59] text-white shadow-md scale-[1.03]'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400')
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
              className="w-full pl-8 pr-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#222A59] focus:bg-white focus:ring-2 focus:ring-[#222A59]/10 outline-none transition-all duration-200"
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
              <label htmlFor={field.id} className="block text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-1.5">
                {field.label}
                {field.required
                  ? <span className="text-brand-red"> *</span>
                  : <span className="text-gray-300 font-medium normal-case tracking-normal"> (optional)</span>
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
                  'w-full px-4 py-3 rounded-2xl border bg-gray-50 text-base sm:text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:ring-2 outline-none transition-all duration-200 ' +
                  (field.type === 'email' && showEmailError
                    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                    : 'border-gray-200 focus:border-[#222A59] focus:ring-[#222A59]/10')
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
          className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-red text-white text-sm font-bold shadow-[0_4px_16px_rgba(217,38,38,0.28)] hover:bg-brand-red-dark hover:shadow-[0_8px_26px_rgba(217,38,38,0.38)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Processing…
            </span>
          ) : (
            <>
              <span>Give {displayAmount} for {programName}</span>
              <FiArrowUpRight className="w-4 h-4" />
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-gray-400 font-medium">
          <FiLock className="w-3 h-3" />
          <span>{isBankTransferMode ? 'UPI QR · GPay / PhonePe / Paytm' : 'Secure'}</span>
        </p>
        <p className="text-center text-xs text-gray-500">{DONATION_NOTE}</p>
      </motion.form>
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

  const [activeKey, setActiveKey] = useState<string>(validKey);

  /* Sync if URL param changes (e.g. back/forward navigation) */
  useEffect(() => {
    if (causeParam && programs.some((p) => p.key === causeParam)) {
      setActiveKey(causeParam);
    }
  }, [causeParam]);

  const active = programs.find((p) => p.key === activeKey)!;
  const Icon = active.icon;
  const isBlind = activeKey.startsWith('blind-');

  return (
    <>
      {/* ── PROGRAM SELECTOR TABS ─────────────────────────────────────── */}
      <section className="py-10 bg-gray-50 border-b border-gray-100">
        <div className="container-site">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gray-400 mb-4 text-center">
            What would you like to help with?
          </p>
          {/* One tab per cause; a link to a single blind gift highlights the Blind Children tab */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {programs.filter((prog) => !isBlindGift(prog.key)).map((prog) => {
              const BtnIcon = prog.icon;
              const isBlindTab = prog.key === BLIND_CAMPAIGN_SLUG;
              const isActive = isBlindTab ? isBlind : prog.key === activeKey;
              return (
                <button
                  key={prog.key}
                  type="button"
                  onClick={() => setActiveKey(prog.key)}
                  aria-pressed={isActive}
                  className={
                    'inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all duration-200 cursor-pointer ' +
                    (isActive
                      ? 'bg-[#222A59] border-[#222A59] text-white shadow-lg scale-[1.04]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#222A59] hover:text-[#222A59]')
                  }
                >
                  <BtnIcon className="w-4 h-4" />
                  {isBlindTab ? 'Blind Children' : prog.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HERO SPLIT ────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site">
          {/* initial={false}: the first view is visible straight away; only switching causes animates */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeKey}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
            >
              {/* LEFT – Program Context */}
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#222A59] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <SectionLabel>{active.label}</SectionLabel>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-brand-black leading-[1.1] mb-3">
                  {active.heading.split(' ').slice(0, 1).join(' ')}{' '}
                  <span className="text-brand-orange">
                    {active.heading.split(' ').slice(1).join(' ')}
                  </span>
                </h2>

                <p className="text-brand-red font-semibold text-sm mb-5">{active.tagline}</p>

                <p className="text-gray-600 text-base leading-relaxed mb-8">
                  {active.description}
                </p>

                {active.key.startsWith('blind-') && <DeadlineNote className="mb-6" />}

                <Link
                  href={active.programHref}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-red hover:underline underline-offset-4"
                >
                  Learn more
                  <FiArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* RIGHT – Form (sticky) */}
              <div className="lg:col-span-7 lg:sticky lg:top-28">
                <DonationForm campaignSlug={active.campaignSlug} programName={active.label} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

    </>
  );
}
