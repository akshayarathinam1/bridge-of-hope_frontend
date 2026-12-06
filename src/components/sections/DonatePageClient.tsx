'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  parseCheckoutDraft,
  readCheckoutDraftRaw,
  saveCheckoutDraft,
  subscribeNoop,
  type CheckoutDraft,
} from '@/lib/checkoutDraft';
import Link from 'next/link';
import {
  FiHeart,
  FiEye,
  FiArrowRight,
  FiLock,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import SectionLabel from '@/components/ui/SectionLabel';
import { isValidEmail, suggestEmailFix } from '@/lib/emailCheck';
import { lettersOnly, phoneOnly, PHONE_PATTERN, PHONE_TITLE } from '@/lib/inputFilters';
import { FUNDRAISER_ICONS } from '@/lib/initiatives';
import UpdatesConsent from '@/components/ui/UpdatesConsent';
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
  causeKey,
  campaignSlug,
  programName,
  saved,
}: {
  /** The page's ?cause= key, so checkout's "Edit" link comes back to the same gift. */
  causeKey: string;
  /** Backend campaign slug; differs from the page's ?cause= key for some programs. */
  campaignSlug: string;
  programName: string;
  /** Details from an earlier visit to checkout for this same gift, so "Edit" doesn't lose them. */
  saved: CheckoutDraft | null;
}) {
  const router = useRouter();
  const savedIsPreset = saved ? PRESETS.includes(saved.amount) : false;
  const [selected, setSelected] = useState(saved ? (savedIsPreset ? saved.amount : 0) : DEFAULT_AMOUNT);
  const [custom, setCustom] = useState(saved && !savedIsPreset ? String(saved.amount) : '');
  const [name, setName] = useState(saved?.name ?? '');
  const [email, setEmail] = useState(saved?.email ?? '');
  const [phone, setPhone] = useState(saved?.phone ?? '');
  const [wantsUpdates, setWantsUpdates] = useState(saved?.wantsUpdates ?? false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const amount = custom ? parseInt(custom) || 0 : selected;
  const emailValid = isValidEmail(email);
  const emailSuggestion = emailValid ? suggestEmailFix(email) : null;
  const showEmailError = emailTouched && email.length > 0 && !emailValid;
  const displayAmount = amount > 0 ? `₹${amount.toLocaleString('en-IN')}` : '₹—';

  const handlePreset = (val: number) => { setSelected(val); setCustom(''); };
  const handleCustom = (val: string) => { setCustom(val.replace(/\D/g, '')); setSelected(0); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !name || !email) return;
    if (!emailValid) {
      setEmailTouched(true);
      return;
    }
    setLeaving(true);

    /* The Razorpay order is created on the review page, when the donor presses Pay. */
    saveCheckoutDraft({
      causeKey,
      campaignSlug,
      programName,
      amount,
      giftLabel: custom ? '' : giftLabelFor(selected),
      name: name.trim(),
      email: email.trim(),
      phone,
      wantsUpdates,
    });
    router.push('/donate/checkout');
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-8">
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
          <p className="text-sm text-gray-700">Add your name and email so we can send your receipt.</p>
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
                    <p className="text-gray-500">Your receipt will be emailed here right after payment.</p>
                  )}
                </div>
              )}
            </div>
          ))}
          <UpdatesConsent checked={wantsUpdates} onChange={setWantsUpdates} />
        </div>

        <button
          type="submit"
          disabled={!amount || !name || !emailValid || leaving}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 py-3.5 rounded-full bg-brand-red text-white text-base font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {leaving ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Opening checkout…
            </span>
          ) : (
            <span>Continue to pay {displayAmount}</span>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-500">
          <FiLock className="w-3 h-3" aria-hidden="true" />
          <span>You can check everything before you pay. Secure payment by Razorpay.</span>
        </p>
        <p className="text-center text-xs text-gray-500">{DONATION_NOTE}</p>
      </form>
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

  /* null on the server and first hydration pass; the form remounts with saved details after. */
  const draftRaw = useSyncExternalStore(subscribeNoop, readCheckoutDraftRaw, () => null);
  const saved = useMemo(() => {
    const draft = parseCheckoutDraft(draftRaw);
    return draft && draft.causeKey === active.key ? draft : null;
  }, [draftRaw, active.key]);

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
          <DonationForm
            key={saved ? `${active.key}:saved` : active.key}
            causeKey={active.key}
            campaignSlug={active.campaignSlug}
            programName={active.label}
            saved={saved}
          />
        </div>
      </div>
    </section>
  );
}
