/**
 * Facts behind the website text. Every line on the site must be true today.
 *
 * Leave a value empty ('' / null / []) until it is confirmed: the site hides any line whose
 * value is missing, so a blank or a guess is never published.
 */

import { SITE_IMAGES } from '@/lib/images';

/** Campaign slug in the backend (created by its seed_campaigns command). */
export const BLIND_CAMPAIGN_SLUG = 'blind-children';

/** When the campaign runs, as shown across the site. Use a date, not "this month", and update it when the campaign changes. */
export const CAMPAIGN_PERIOD = 'in December 2026';

export interface Trustee {
  name: string;
  role: string;
}

interface TrustFacts {
  regNo: string;
  trustees: Trustee[];
  pan: string;
  /** Exact wording agreed with the chartered accountant, e.g. "80G application in progress". */
  taxStatus: string;
  /** true only once 80G is approved: the donate form then offers the PAN field. */
  taxReceiptsActive: boolean;
  /** "We exist because …", a full sentence or two. */
  reason: string;
  /** e.g. "10 AM to 6 PM". */
  phoneHours: string;
  /** Percentage of a gift spent on campaign items, e.g. 95. */
  campaignPercent: number | null;
  /** What the rest covers, e.g. "payment fees and delivery". */
  restCovers: string;
  /** Bills and photos are posted within this many days. */
  updateWithinDays: number | null;
  /** Add once a fluent reader has checked it: பார்வையில்லாத குழந்தைகளுக்கு ஒளி கொடுப்போம் */
  tamilLine: string;
}

export const TRUST: TrustFacts = {
  regNo: '',
  trustees: [],
  pan: '',
  taxStatus: '',
  taxReceiptsActive: false,
  reason: '',
  phoneHours: '',
  campaignPercent: null,
  restCovers: '',
  updateWithinDays: null,
  tamilLine: '',
};

export interface Gift {
  id: string;
  name: string;
  line: string;
  /** From the supplier quotes. All four are needed before any price is shown. */
  priceInr: number | null;
}

export const GIFTS: Gift[] = [
  { id: 'cane', name: 'One white cane', line: 'Walk to school safely.', priceInr: null },
  { id: 'braille-kit', name: 'One Braille kit', line: 'Write and read independently.', priceInr: null },
  { id: 'eye-check-up', name: 'One eye check-up', line: 'Find out if their sight can be helped.', priceInr: null },
  {
    id: 'starter-pack',
    name: 'Full starter pack for one child',
    line: 'Cane, Braille kit and check-up together.',
    priceInr: null,
  },
];

export const giftsPriced = GIFTS.every((g) => g.priceInr !== null);

const starterPackPrice = GIFTS.find((g) => g.id === 'starter-pack')?.priceInr ?? null;

/** Donate form buttons: the price list once it is complete, plain amounts until then. */
export const PRESET_AMOUNTS: number[] = giftsPriced
  ? [...new Set(GIFTS.map((g) => g.priceInr as number))]
  : [500, 1000, 2500, 5000];

export const DEFAULT_AMOUNT = (giftsPriced && starterPackPrice) || 1000;

/** What a preset amount buys, or '' while prices are not set. */
export const giftLabelFor = (amount: number): string =>
  giftsPriced ? GIFTS.filter((g) => g.priceInr === amount).map((g) => g.name).join(' or ') : '';

export const inr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export interface Fundraiser {
  /** Backend campaign slug, also the donate page's ?cause= key. */
  slug: string;
  /** Matches a GIFTS id, for the price once all prices are set. */
  giftId?: string;
  label: string;
  title: string;
  reason: string;
  image: string;
  /** What the photo shows, for screen readers and image search. Don't present placeholder photos as our own work. */
  imageAlt: string;
  /** Button text; 'Donate' when left out. */
  cta?: string;
}

/** Cards on the home page. Goal, end date and totals come from the backend campaign. */
export const FUNDRAISERS: Fundraiser[] = [
  {
    slug: 'blind-new-dresses',
    label: 'New dresses',
    title: `Gift a new dress ${CAMPAIGN_PERIOD}`,
    reason: 'We want to give the dresses before the end of December. Your gift today helps a visually impaired child wear something new.',
    image: SITE_IMAGES.dressHandover,
    imageAlt: 'Smiling schoolgirl in dark glasses receiving a folded pink dress',
    cta: 'Gift a Dress Now',
  },
  {
    slug: 'blind-braille-kits',
    giftId: 'braille-kit',
    label: 'Braille kits',
    title: 'Help a blind child read and write',
    reason: 'Without Braille tools, a child depends on others for every lesson. Help us buy a Braille kit for blind students.',
    image: SITE_IMAGES.heroBraille,
    imageAlt: 'Hands reading a Braille book by touch',
  },
  {
    slug: 'blind-white-canes',
    giftId: 'cane',
    label: 'White canes',
    title: 'Help a blind child walk to school safely',
    reason: 'Without a cane, the walk to school is harder and less safe. Help us buy a white cane for children who need one.',
    image: SITE_IMAGES.fundraiserCane,
    imageAlt: 'Person walking along a park path with a white cane',
  },
  {
    slug: 'blind-eye-check-ups',
    giftId: 'eye-check-up',
    label: 'Eye check-ups',
    title: 'Help find out if a child’s sight can be helped',
    reason: 'Some eye problems can be treated if they are found early.',
    image: SITE_IMAGES.fundraiserEyeTest,
    imageAlt: 'Trial frame glasses used for eye tests',
  },
];

export const donateHref = (cause: string) => `/donate?cause=${cause}`;

/** Opens WhatsApp with a ready message; the visitor picks who to send it to. */
export const whatsappShareHref = (title: string, cause: string) =>
  `https://wa.me/?text=${encodeURIComponent(`${title}. Donate here: https://bhfoundations.com${donateHref(cause)}`)}`;

export const HERO_SUBLINE =
  'Many blind children study without Braille tools, a white cane or an eye check-up. ' +
  (giftsPriced && starterPackPrice
    ? `${inr(starterPackPrice)} gives one child all three.`
    : 'A starter pack gives one child all three.');

export const ABOUT_PARAGRAPHS = [
  ['Bridge of Hope Foundation is an NGO in Chennai. We are a charity in Royapuram, and we are starting with blind children.', TRUST.reason].filter(Boolean).join(' '),
  'We want you to be able to check us. Every donation we receive and every rupee we spend will be shown on our Updates page, with the bill and a handover photo.',
  `Our focus ${CAMPAIGN_PERIOD} is blind children, alongside our other programmes.`,
];

const trusteeList = TRUST.trustees.map((t) => `${t.name} (${t.role})`).join(', ');

/** Rows of the trust details block; empty until at least one fact is confirmed. */
export const TRUST_DETAILS = [
  { label: 'Registered trust', value: TRUST.regNo && `Bridge of Hope Foundation, Reg. No. ${TRUST.regNo}` },
  { label: 'Trustees', value: trusteeList },
  { label: 'PAN', value: TRUST.pan },
  { label: '12A / 80G', value: TRUST.taxStatus },
].filter((row) => row.value);

/** Line under the donate buttons. */
export const DONATION_NOTE = [
  `Donations go to Bridge of Hope Foundation${TRUST.regNo ? `, Reg. No. ${TRUST.regNo}` : ''}.`,
  TRUST.taxStatus && `Tax receipt: ${TRUST.taxStatus}.`,
]
  .filter(Boolean)
  .join(' ');

export const TRUST_BOX_TEXT =
  `We show our books openly. ${
    TRUST.updateWithinDays ? `Within ${TRUST.updateWithinDays} days of` : 'After'
  } every purchase or handover, we post the bill and a photo on our Updates page. Ask for updates when you donate and we will send them to you too.`;

const spendingSplit =
  TRUST.campaignPercent && TRUST.restCovers
    ? `${TRUST.campaignPercent}% goes to the campaign items. The rest covers ${TRUST.restCovers}. `
    : '';

export const SITE_FAQS: { question: string; answer: string }[] = [
  {
    question: 'Who runs Bridge of Hope?',
    answer:
      trusteeList && TRUST.regNo
        ? `Bridge of Hope Foundation is run by its trustees: ${trusteeList}. Our registration number is ${TRUST.regNo}. We publish every bill and handover photo, so you can check us yourself.`
        : '',
  },
  { question: 'Can I get a tax receipt?', answer: TRUST.taxStatus },
  {
    question: 'How is my donation used?',
    answer: `${spendingSplit}We post the bills on our Updates page after each handover.`,
  },
  {
    question: 'How will I know my gift reached the children?',
    answer:
      'Ask for updates when you donate. After the handover we send you photos (taken with consent from the school and guardians) and the bills.',
  },
  {
    question: 'Can I visit?',
    answer: 'Yes. Our office is in Royapuram, Chennai. Join our next handover day, or message us on WhatsApp at +91 98849 35959 to arrange a visit.',
  },
  {
    question: 'Want to support as a business?',
    answer:
      'Talk to us. Message us on WhatsApp at +91 98849 35959 or email info@bhfoundations.com, and we will find a way to work together.',
  },
].filter((faq) => faq.answer);

/** Confirmed contents of one Braille kit, as a full sentence. Empty until confirmed: the question stays hidden. */
export const BRAILLE_KIT_CONTENTS = '';

/** Questions on the Blind Children page. */
export const BLIND_FAQS: { question: string; answer: string }[] = [
  {
    question: 'Who does this campaign help?',
    answer: 'Visually impaired children. We are starting in Chennai.',
  },
  {
    question: 'How can I donate to blind children?',
    answer: 'Open our Donate page and choose a new dress, a Braille kit, a white cane, an eye check-up or a starter pack. You can also enter your own amount.',
  },
  { question: 'What is in a Braille kit?', answer: BRAILLE_KIT_CONTENTS },
  {
    question: 'What is in a starter pack?',
    answer: 'A white cane, a Braille kit and an eye check-up for one child.',
  },
  {
    question: 'How can I check how my gift was used?',
    answer: 'After each handover we post the bills on our Updates page. Ask for updates when you donate and we will send them to you too.',
  },
].filter((faq) => faq.answer);

export interface SpendingUpdate {
  /** e.g. "12 January 2027" */
  date: string;
  /** Plain caption, e.g. "Braille slates and styluses bought for <school>, <date>" */
  title: string;
  text?: string;
  /** Files in public/, e.g. "/updates/2027-01-bill.jpg". Photos need written consent. */
  bill?: string;
  photo?: string;
}

/** Shown on /updates, newest first. */
export const UPDATES: SpendingUpdate[] = [];
