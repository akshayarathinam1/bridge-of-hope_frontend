/**
 * Text for the PageInfo block on each page. Like src/lib/campaign.ts: only what is true today.
 * Only the blind children programme is starting, so the other five are written as plans.
 * No 80G or tax claims here.
 */
export interface PageInfoContent {
  title: string;
  intro?: string;
  items: { title: string; text: string }[];
  links?: { label: string; href: string }[];
}

const BLIND = { label: 'Help blind children', href: '/programs/blind-children' };
const DONATE = { label: 'Donate to help blind children', href: '/donate' };
const VOLUNTEER = { label: 'Volunteer in Chennai', href: '/get-involved' };
const UPDATES = { label: 'See where donations go', href: '/updates' };
const CONTACT = { label: 'Contact us', href: '/contact' };
const PROGRAMMES = { label: 'See all our programmes', href: '/programs' };

const NEWS =
  'We have not announced a start date. Follow us on Instagram, or message us on WhatsApp at +91 98849 35959, to ask for news.';

export const PAGE_INFO = {
  home: {
    title: 'How to donate for blind children',
    intro: 'Four simple steps, from your gift to the bill.',
    items: [
      { title: '1. Choose a gift', text: 'Pick a new dress, a Braille kit, a white cane, an eye check-up or a starter pack.' },
      { title: '2. Choose an amount', text: 'Use one of the amounts on the Donate page, or enter your own.' },
      { title: '3. Ask for updates', text: 'Tick the updates box on the form if you want to hear how your donation is used, by email or WhatsApp.' },
      { title: '4. Check our work', text: 'After each handover, we will post the bills on our Updates page, so you can see how the money was spent.' },
    ],
    links: [BLIND, VOLUNTEER, UPDATES],
  },
  about: {
    title: 'Quick facts about our NGO in Chennai',
    items: [
      { title: 'Where is Bridge of Hope Foundation?', text: 'Our office is at No 58/113, 1st Floor, East Madha Church Street, Royapuram, Chennai 600013.' },
      { title: 'Who are we helping first?', text: 'Visually impaired children. We want to give them new dresses, Braille kits, white canes and eye check-ups.' },
      { title: 'How can you check our work?', text: 'Look at our Updates page. We will post bills there after each handover. You can also message us and ask.' },
      { title: 'How can you reach us?', text: 'Message us on WhatsApp at +91 98849 35959, or email info@bhfoundations.com.' },
    ],
    links: [BLIND, UPDATES, CONTACT],
  },
  contact: {
    title: 'What to tell us in your message',
    intro: 'A few details help us answer you faster.',
    items: [
      { title: 'About a donation', text: 'Send the date, the amount and the transaction ID. Never send your UPI PIN, card details or an OTP to anyone.' },
      { title: 'About how money is used', text: 'Ask us anything about the campaign. We reply within 2 working days.' },
      { title: 'To volunteer', text: 'Use the form on our Get Involved page. It asks when you are free and which area interests you.' },
      { title: 'For businesses and schools', text: 'Tell us your name, your organisation and how you would like to work with us. You can email info@bhfoundations.com.' },
    ],
    links: [VOLUNTEER, DONATE, UPDATES],
  },
  donate: {
    title: 'Questions about donating online',
    items: [
      { title: 'How can I pay?', text: 'Online with UPI (GPay, PhonePe, Paytm and others), a debit or credit card, or netbanking. You check your donation on a review page before you pay.' },
      { title: 'Can I choose my own amount?', text: 'Yes. Pick one of the amounts shown, or type your own in the custom amount box.' },
      { title: 'What is in a starter pack?', text: 'A white cane, a Braille kit and an eye check-up for one visually impaired child.' },
      { title: 'How do I pay safely?', text: 'Payments go through Razorpay’s secure window; we never see your card number or UPI PIN. Never share your PIN or an OTP with anyone, including us.' },
      { title: 'How will I know how my gift was used?', text: 'Tick the updates box on the form. After each handover, we will also post the bills on our Updates page.' },
      { title: 'Can I get a receipt?', text: 'Yes. It is emailed to you right after your payment. This is a payment receipt.' },
      { title: 'What if I pay twice by mistake?', text: 'Message us on WhatsApp at +91 98849 35959 with the payment details.' },
    ],
    links: [BLIND, UPDATES, CONTACT],
  },
  'blind-children': {
    title: 'What your gift helps with',
    items: [
      { title: 'Braille kit', text: 'For reading and writing by touch.' },
      { title: 'White cane', text: 'For walking with more confidence. Each child needs the right length.' },
      { title: 'Eye check-up', text: 'To find out if a child’s sight can be helped.' },
      { title: 'New dress', text: 'Something new to wear this December.' },
    ],
  },
  'blind-steps': {
    title: 'How it works',
    items: [
      { title: '1. You choose', text: 'You choose a gift and an amount.' },
      { title: '2. We buy', text: 'We buy the items for the campaign.' },
      { title: '3. We hand over', text: 'We hand them over, with consent for any photos.' },
      { title: '4. We show the bills', text: 'We will post the bills on our Updates page.' },
    ],
    links: [DONATE, VOLUNTEER, UPDATES],
  },
  'get-involved': {
    title: 'How to help a blind person with respect',
    intro: 'Simple habits for volunteers, and for everyone.',
    items: [
      { title: 'Say who you are', text: 'Say hello and give your name. Tell the person when you are leaving, so they are not left talking to an empty space.' },
      { title: 'Ask first', text: 'Ask “Would you like some help?” and wait for the answer. Not everyone needs help, and that is fine.' },
      { title: 'Offer your arm', text: 'Let the person hold your arm just above the elbow and walk half a step ahead. Do not pull them, or hold their cane.' },
      { title: 'Give clear directions', text: 'Say “the door is on your left” instead of “it is over there”. Mention steps before you reach them.' },
      { title: 'Speak to the person', text: 'Talk to them directly, not to the friend or parent beside them.' },
      { title: 'Ask before taking photos', text: 'Photos of children need consent from the school and guardians.' },
    ],
    links: [BLIND, PROGRAMMES, CONTACT],
  },
  updates: {
    title: 'How we show where donations go',
    items: [
      { title: 'What each update will show', text: 'The date, what we bought or handed over, the bill and a photo.' },
      { title: 'Why some photos may be missing', text: 'We take photos of children only with consent from the school and guardians. Without consent, we will not post the photo.' },
      { title: 'How to get updates yourself', text: 'Tick the updates box when you donate, and we will tell you how your donation is used by email or WhatsApp.' },
      { title: 'Have a question about a bill?', text: 'Message us on WhatsApp at +91 98849 35959, or use our contact form. We reply within 2 working days.' },
    ],
    links: [DONATE, BLIND, CONTACT],
  },
  gallery: {
    title: 'About the pictures on this page',
    items: [
      { title: 'Instagram posts', text: 'These are posts about our plans and campaigns. The pictures in them are for illustration and do not show our own handovers.' },
      { title: 'Photos of our work', text: 'We will add photos after our first handover. Photos of children need consent from the school and guardians.' },
    ],
    links: [BLIND, UPDATES, VOLUNTEER],
  },
  programs: {
    title: 'What has started and what is planned',
    items: [
      { title: 'Which programme is starting first?', text: 'Blind Children. It is for visually impaired children, and we are starting in Chennai.' },
      { title: 'Have the other programmes started?', text: 'Not yet. Elderly care, education, child and orphan care, medical support and social service are plans for now.' },
      { title: 'What does the first programme give?', text: 'New dresses, Braille kits, white canes and eye check-ups for visually impaired children.' },
      { title: 'How can I help now?', text: 'Donate to help blind children, or volunteer. On the volunteer form you can also choose the area that interests you.' },
    ],
    links: [BLIND, VOLUNTEER, DONATE],
  },
  education: {
    title: 'Questions about our education plans',
    items: [
      { title: 'What do we want to help with?', text: 'School books and other supplies for children in Chennai.' },
      { title: 'Is learning part of our work now?', text: 'Yes, through our first campaign. We are raising money for Braille kits, which help blind children read and write.' },
      { title: 'When will this programme start?', text: NEWS },
      { title: 'Can I offer my time?', text: 'Yes. Choose Education on our volunteer form and tell us what you are good at.' },
    ],
    links: [{ label: 'Help a blind child read and write', href: '/programs/blind-children' }, VOLUNTEER, PROGRAMMES],
  },
  'child-orphan-care': {
    title: 'Questions about child and orphan care',
    items: [
      { title: 'What do we want to help with?', text: 'Daily needs and care for orphan children and other children in Chennai who need support.' },
      { title: 'What if a child needs help now?', text: 'Call Childline on 1098. It is a free helpline for children in India. In an emergency, call 112.' },
      { title: 'Do you arrange adoptions?', text: 'No. Legal adoption in India goes through the Central Adoption Resource Authority (CARA).' },
      { title: 'When will this programme start?', text: NEWS },
    ],
    links: [BLIND, VOLUNTEER, PROGRAMMES],
  },
  'elderly-care': {
    title: 'Questions about our elderly care plans',
    items: [
      { title: 'What do we want to help with?', text: 'Company, comfort and daily support for senior citizens in Chennai.' },
      { title: 'What if an older person needs help now?', text: 'Call Elderline on 14567, the national helpline for senior citizens. In an emergency, call 112.' },
      { title: 'What can I do today?', text: 'Visit or call an older neighbour. Ask if they need anything from the shop, or just sit and talk.' },
      { title: 'When will this programme start?', text: NEWS },
    ],
    links: [VOLUNTEER, BLIND, PROGRAMMES],
  },
  'medical-support': {
    title: 'Questions about our medical help plans',
    items: [
      { title: 'What do we want to help with?', text: 'Medicines and other essential healthcare for families in Chennai who cannot easily afford them.' },
      { title: 'What if someone needs a doctor now?', text: 'Call 108 for an ambulance in Tamil Nadu, or go to the nearest hospital. We cannot give emergency or medical help.' },
      { title: 'Is any health support part of our work now?', text: 'Our first campaign is raising money for eye check-ups for visually impaired children.' },
      { title: 'When will this programme start?', text: NEWS },
    ],
    links: [{ label: 'Help with eye check-ups', href: '/programs/blind-children' }, VOLUNTEER, PROGRAMMES],
  },
  'social-services': {
    title: 'Questions about our social service plans',
    items: [
      { title: 'What do we want to help with?', text: 'Community support for people and families in Chennai who are going through a hard time.' },
      { title: 'What if a family is in danger now?', text: 'Call 112, the emergency number in India. We do not run an emergency service.' },
      { title: 'Can my group or business join in?', text: 'Yes, talk to us. Message us on WhatsApp at +91 98849 35959 or email info@bhfoundations.com.' },
      { title: 'When will this programme start?', text: NEWS },
    ],
    links: [VOLUNTEER, BLIND, CONTACT],
  },
} satisfies Record<string, PageInfoContent>;

export type PageInfoKey = keyof typeof PAGE_INFO;
