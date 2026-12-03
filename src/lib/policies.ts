import { isBankTransferMode } from '@/lib/payments';

/**
 * Privacy, terms and refund pages.
 *
 * These are DRAFTS. On the live site they return 404 and nothing links to them until both are true:
 *   1. POLICIES_APPROVED is true (after a lawyer or chartered accountant has checked the text), and
 *   2. no "[Decide: …]" note is left in the text below.
 * On a developer's computer they always open, with the notes highlighted.
 */
export const POLICIES_APPROVED = false;

/** Shown as "Last updated", e.g. "15 December 2026". Set it on the day the pages go live. */
const LAST_UPDATED = '[Decide: date the pages go live]';

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Policy {
  slug: 'privacy-policy' | 'terms' | 'refund-policy';
  title: string;
  description: string;
  intro: string;
  updated: string;
  sections: PolicySection[];
}

const CONTACT: PolicySection = {
  heading: 'Contact us',
  paragraphs: [
    'Bridge of Hope Foundation, No 58/113, 1st Floor, East Madha Church Street, Royapuram, Chennai – 600013, Tamil Nadu, India.',
    'Email info@bhfoundations.com or call or WhatsApp +91 98849 35959.',
  ],
};

export const POLICIES: Policy[] = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    description: 'What personal details Bridge of Hope Foundation collects on this website, why, who handles them and how to ask for changes or deletion.',
    intro: 'This page explains what personal details we collect on this website, why we need them and what you can ask us to do with them.',
    updated: LAST_UPDATED,
    sections: [
      {
        heading: 'What we collect',
        bullets: [
          'When you donate: your name, email address, the amount and the cause, and your phone number if you give it.',
          isBankTransferMode
            ? 'When you pay by UPI or bank transfer: the reference code we give you and the transaction ID (UTR) if you send it to us. Your payment details also appear in our bank statement.'
            : 'When you pay online: the payment ID, the payment method and whether the payment succeeded. Razorpay collects your card, UPI or bank details. We do not receive your full card number or your PIN.',
          'When you contact us or volunteer: your name, email address and message, and your phone number, areas of interest and availability if you give them.',
          'For security and to prevent misuse: your IP address with donations and messages, and your browser type with donations.',
          'If you message us on WhatsApp: your number and what you send us.',
        ],
      },
      {
        heading: 'Why we use it',
        bullets: [
          'To record your donation, confirm your payment and send your receipt.',
          'To keep the accounts and records the law asks us to keep.',
          'To reply to your message or volunteer application.',
          'To tell you how your donation was used, only if you ticked the updates box. You can ask us to stop at any time.',
          'To protect the website from fraud and misuse.',
        ],
        paragraphs: ['We do not sell your personal details.'],
      },
      {
        heading: 'Who handles it for us',
        paragraphs: ['We use these companies to run the website and process donations. They may store or handle data outside India.'],
        bullets: [
          'Render (website and server hosting) and Cloudflare (website delivery and security).',
          'Supabase (database) and our file storage provider [Decide: confirm the provider, e.g. Cloudflare R2].',
          'Resend (sending emails).',
          isBankTransferMode ? 'Our bank and your UPI app (payments).' : 'Razorpay (payments).',
          'WhatsApp, if you choose to message us there.',
          '[Decide: keep this line only if error monitoring is switched on] Sentry (technical error reports).',
        ],
      },
      {
        heading: 'Sharing with others',
        paragraphs: [
          'We may also share details with our auditors, or with government authorities when the law requires it.',
        ],
      },
      {
        heading: 'Cookies and browser storage',
        paragraphs: [
          'We do not use advertising or analytics cookies. After you donate, your browser keeps your email address for that visit only, so the thank-you page can show where your receipt will go.',
          'Cloudflare may set cookies needed for security. Links to Instagram, Facebook, X and WhatsApp open those services, which have their own privacy policies.',
        ],
      },
      {
        heading: 'How long we keep it',
        bullets: [
          'Donation and receipt records: [Decide: number of years, with your chartered accountant].',
          'Contact and volunteer messages: [Decide: for example 12 months after the last reply].',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You can ask us for a copy of your details, or to correct or delete them, or withdraw your consent. Some donation records may have to be kept by law even if you ask us to delete them.',
          'Write to [Decide: name of the person who handles privacy requests] at info@bhfoundations.com. We will reply within [Decide: number of days]. If you are not satisfied, you may have the right to complain to the Data Protection Board of India.',
        ],
      },
      {
        heading: 'Children',
        paragraphs: [
          'The forms on this website are for adults. If you are under 18, please ask a parent or guardian to contact us.',
          'We publish photos of children we support only with consent from the school and guardians. If you want a photo removed, contact us.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: ['If we change this policy, we will post the new version here with a new date.'],
      },
      CONTACT,
    ],
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    description: 'The terms for using the Bridge of Hope Foundation website and for donating through it.',
    intro: 'These terms apply when you use this website or donate through it.',
    updated: LAST_UPDATED,
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          'This website is run by Bridge of Hope Foundation, Royapuram, Chennai. [Decide: legal form and registration number, exactly as on the registration certificate]',
        ],
      },
      {
        heading: 'Donations',
        bullets: [
          'Donations are voluntary. You do not receive goods or services in return.',
          'Donations on this website are one-time payments in Indian rupees. We do not set up automatic repeat payments.',
          'Please give your correct name and email address, and use only money and payment methods you are entitled to use.',
          isBankTransferMode
            ? 'Payments by UPI or bank transfer are checked by our team. We email your receipt after we confirm the payment.'
            : 'We email your receipt after your payment is confirmed.',
          'Gifts from outside India: [Decide: for example "We can accept donations only from Indian citizens, from an Indian bank account". Ask your chartered accountant about FCRA].',
        ],
      },
      {
        heading: 'How donations are used',
        paragraphs: [
          'We use your donation for the cause you choose. [Decide: what happens if a cause has received enough or cannot go ahead, for example "we may use it for another of our programmes"]',
        ],
      },
      {
        heading: 'Cancellations and refunds',
        paragraphs: ['Please see our Refund Policy.'],
      },
      {
        heading: 'Using this website',
        bullets: [
          'Do not misuse the website, try to break into it, or send false or harmful content through its forms.',
          'Our name, logo and text belong to us. Please ask before using them. Some photos belong to others and are used under licence.',
          'Some photos on this site are for illustration and do not show the people we support.',
        ],
      },
      {
        heading: 'Links and availability',
        paragraphs: [
          'We link to services we do not control, such as Instagram and WhatsApp. Their own terms apply there.',
          'We try to keep the website correct and available, but it may sometimes contain mistakes or be offline. Tell us if you see something wrong.',
        ],
      },
      {
        heading: 'Law',
        paragraphs: ['Indian law applies to these terms. [Decide: courts, for example "The courts in Chennai have jurisdiction"]'],
      },
      CONTACT,
    ],
  },
  {
    slug: 'refund-policy',
    title: 'Refund Policy',
    description: 'When Bridge of Hope Foundation refunds a donation, how to ask and what details to send.',
    intro: 'Donations are normally not refunded, because we use them for our work. We know mistakes happen, so this page explains when you can ask.',
    updated: LAST_UPDATED,
    sections: [
      {
        heading: 'When you can ask for a refund',
        bullets: [
          'you paid twice by mistake,',
          'you entered the wrong amount, or',
          'the payment was made without your permission. Please tell your bank immediately as well.',
        ],
        paragraphs: ['Write to us within [Decide: number of days, for example 7] days of the payment if:'],
      },
      {
        heading: 'How to ask',
        paragraphs: ['Email info@bhfoundations.com or WhatsApp +91 98849 35959 with:'],
        bullets: [
          'your name and the email address you used,',
          'the amount and date,',
          'your donation reference or transaction ID (UTR),',
          'the reason.',
        ],
      },
      {
        heading: 'What happens next',
        paragraphs: [
          'We will check the payment and reply within [Decide: number of working days].',
          'If we agree to the refund, we will send it to the account or payment method you paid from, within [Decide: number of working days]. Your bank may take more time to show it.',
          'If we have already sent a receipt, it will be cancelled or corrected.',
          'We will never ask for your PIN, OTP, CVV or password to make a refund.',
        ],
      },
      {
        heading: 'If a payment failed but money left your account',
        paragraphs: [
          'Contact your bank or UPI app first. If the money reached us, we will trace it and either record it as your donation or return it, as you choose.',
        ],
      },
      CONTACT,
    ],
  },
];

const hasOpenNotes = JSON.stringify(POLICIES).includes('[Decide:');

/** True once the pages may be shown and linked on the live site. */
export const policiesLive = POLICIES_APPROVED && !hasOpenNotes;

/** Drafts also open in local development, for review. */
export const policiesVisible = policiesLive || process.env.NODE_ENV === 'development';
