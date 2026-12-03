/**
 * Programs come from the admin dashboard (GET /content/programs/). This file holds what the
 * database has no field for yet, plus the links between program slugs and older addresses.
 */
import { apiFetch } from '@/lib/api';
import type { ProgramListItem } from '@/types/api';
import { SITE_IMAGES } from '@/lib/images';

/** Seconds the site caches program content, so dashboard edits show within about a minute. */
export const PROGRAM_REVALIDATE = 60;

export { LEGACY_PROGRAM_SLUGS } from '@/lib/program-redirects';

/**
 * Program slug → the donate page's cause key. Only these programs have a donation cause on the
 * donate page; a program added in the dashboard links to the general donate page instead.
 */
export const DONATE_CAUSE: Record<string, string> = {
  education: 'education',
  'child-orphan-care': 'orphanage',
  'elderly-care': 'old-age',
  'medical-support': 'medical',
  'social-services': 'social-services',
};

export const programHref = (slug: string) => `/programs/${slug}`;

export const donateHrefFor = (slug: string) =>
  DONATE_CAUSE[slug] ? `/donate?cause=${DONATE_CAUSE[slug]}` : '/donate';

/**
 * Shown when the API can't be reached, so the menu, footer, program cards and program pages
 * still work. The text matches what the dashboard was seeded with.
 */
export const FALLBACK_PROGRAM_LINKS: ProgramListItem[] = [
  {
    slug: 'education',
    name: 'Education',
    icon: 'FiBookOpen',
    tagline: 'Every Child Deserves a Chance to Learn.',
    description:
      'Education opens doors to opportunity, confidence, and a brighter future. We aim to support children in accessing learning opportunities and building a strong foundation for life.',
  },
  {
    slug: 'child-orphan-care',
    name: 'Child & Orphan Care',
    icon: 'FiHome',
    tagline: 'Every Child Deserves Care and Compassion.',
    description:
      'Every child deserves to feel safe, valued, and supported. We aim to support children in need by focusing on their well-being, essential needs, and opportunities for a better future.',
  },
  {
    slug: 'elderly-care',
    name: 'Elderly Care',
    icon: 'FiHeart',
    tagline: 'Every Elder Deserves Dignity and Respect.',
    description:
      'Older adults deserve care, comfort, and companionship. We aim to support elderly people in need and promote a life filled with dignity, respect, and compassion.',
  },
  {
    slug: 'medical-support',
    name: 'Medical Support',
    icon: 'FiActivity',
    tagline: 'Healthcare Is a Need, Not a Privilege.',
    description:
      "Access to healthcare can make a meaningful difference in people's lives. We aim to support individuals and families facing medical difficulties through essential assistance and community health initiatives.",
  },
  {
    slug: 'social-services',
    name: 'Social Services',
    icon: 'FiUsers',
    tagline: 'A Small Act of Kindness Can Create Lasting Change.',
    description:
      'A helping hand can bring hope when it matters most. Through social service, we aim to support individuals and families facing challenges and contribute to stronger, more caring communities.',
  },
];

/** Programs shown on the website (hidden ones are left out by the API), in dashboard order. */
export async function fetchProgramList(): Promise<ProgramListItem[]> {
  try {
    const data = await apiFetch<ProgramListItem[]>('/content/programs/', {}, PROGRAM_REVALIDATE);
    if (Array.isArray(data)) return data;
  } catch {
    /* fall back below */
  }
  return FALLBACK_PROGRAM_LINKS;
}

export interface ProgramAction {
  label: string;
  href: string;
}

const tellMe = (topic: string) =>
  `https://wa.me/919884935959?text=${encodeURIComponent(`Please tell me when your ${topic} programme starts.`)}`;

/**
 * Page design text the dashboard can't edit yet (the Program model has no fields for it).
 * Name, tagline, description, cover photo and stats come from the dashboard.
 */
export interface ProgramExtras {
  /** Second line on the programme card. These programmes have not started, so write plans ("we want to"), not current work. */
  summary?: string;
  focusAreas: string[];
  /** Used when the program has no cover photo in the dashboard. */
  image: string;
  imageAlt: string;
  /** Search title and main heading; the programme's dashboard name is used when left out. */
  heading?: string;
  /** Search description; cut from the dashboard description when left out. */
  metaDescription?: string;
  /** First paragraph, above the dashboard description. Says what is planned and whether it has started. */
  plan?: string;
  /** Main heading on the page, when it differs from the search title. */
  pageHeading?: string;
  /** Main button, and an optional second one. */
  primary: ProgramAction;
  secondary?: ProgramAction;
  cta: { lead: string; highlight: string; text: string };
}

export const PROGRAM_EXTRAS: Record<string, ProgramExtras> = {
  education: {
    focusAreas: [
      'Access to learning opportunities',
      'School books and essential supplies',
      "Encouraging children's growth and development",
    ],
    image: SITE_IMAGES.educationClassroom,
    imageAlt: 'Teacher reading with schoolchildren in a classroom',
    summary: 'We want to help children with school books and supplies.',
    heading: 'Help Children Study in Chennai',
    pageHeading: 'Help children study in Chennai',
    metaDescription:
      'We plan to support child education in Chennai with school books and supplies. This has not started yet. See how you can help blind children learn now.',
    plan: "A school book can be the start of a child's favourite subject. We plan to help children with school books and supplies. This programme has not started yet, because we are starting with blind children.",
    primary: { label: 'Help buy a Braille kit', href: '/donate?cause=blind-braille-kits' },
    secondary: { label: 'Tell me when this starts', href: tellMe('education') },
    cta: {
      lead: 'You can help a child',
      highlight: 'learn today.',
      text: 'A Braille kit helps a blind child read and write by touch.',
    },
  },
  'child-orphan-care': {
    focusAreas: [
      'Daily needs and care for orphan children',
      "Children's well-being and development",
      'A caring and supportive environment',
    ],
    image: SITE_IMAGES.orphanageMeal,
    imageAlt: 'Volunteer serving a meal to children sitting together at a shelter',
    summary: 'We want to help with daily needs and care.',
    heading: 'Help Orphan Children in Chennai',
    pageHeading: 'Help orphan children in Chennai',
    metaDescription:
      'We want to help orphan children in Chennai with daily needs and care. This has not started yet. See the plan and how you can help a child now.',
    plan: 'Every child should feel safe and cared for. We want to help orphan children with daily needs. This programme has not started yet, because we are starting with blind children. We want to do it carefully, with the right permissions and partners.',
    primary: { label: 'Choose a gift', href: '/donate' },
    secondary: { label: 'Tell me when this starts', href: tellMe('child and orphan care') },
    cta: {
      lead: 'You can help a child',
      highlight: 'today.',
      text: 'Choose a gift for a visually impaired child.',
    },
  },
  'elderly-care': {
    focusAreas: [
      'Daily support for senior citizens',
      'Care, comfort, and companionship',
      'Promoting dignity and well-being',
    ],
    image: SITE_IMAGES.elderlyCare,
    imageAlt: 'Bridge of Hope volunteer sharing a smile with an elderly woman',
    summary: 'We want to offer company and daily support.',
    heading: 'Help Elderly People in Chennai',
    pageHeading: 'Help elderly people in Chennai',
    metaDescription:
      'We want to help elderly people in Chennai with company and daily support. This has not started yet. Read the plan and tell us if you want to help.',
    plan: 'Sometimes the kindest gift is someone to talk to. We want to offer senior citizens company, comfort and daily support. This programme has not started yet, because we are starting with blind children.',
    primary: { label: 'I want to help elders', href: `https://wa.me/919884935959?text=${encodeURIComponent('I want to help elders.')}` },
    secondary: { label: 'Help a blind child now', href: '/donate' },
    cta: {
      lead: 'You can do one thing',
      highlight: 'today.',
      text: 'Call an older person you care about. Then, if you would like to help us, tell us you are interested.',
    },
  },
  'medical-support': {
    focusAreas: [
      'Medical assistance for people in need',
      'Health awareness and community initiatives',
      'Help with medicines and essential healthcare',
    ],
    image: SITE_IMAGES.medicalCheckup,
    imageAlt: 'Doctor checking an elderly woman’s blood pressure',
    summary: 'We want to help families with needs such as medicines.',
    heading: 'Medical Help Plans in Chennai',
    pageHeading: 'Medical help in Chennai: our plan',
    metaDescription:
      'We want to offer medical help for poor families in Chennai. This has not started yet. Read our plan, or help fund eye check-ups for children now.',
    plan: 'Illness is hard enough without worrying about the cost. We want to help poor families in Chennai with needs such as medicines. This programme has not started yet, so we cannot offer medical help today. In an emergency, call 108.',
    primary: { label: 'Help fund an eye check-up', href: '/donate?cause=blind-eye-check-ups' },
    cta: {
      lead: 'You can help with one health need',
      highlight: 'now.',
      text: 'Help fund an eye check-up for a child.',
    },
  },
  'social-services': {
    focusAreas: [
      'Support for people facing hardship',
      'Community support for families in need',
      'Promoting kindness and social responsibility',
    ],
    image: SITE_IMAGES.socialOutreach,
    imageAlt: 'Volunteer meeting with women and children during a community outreach visit',
    summary: 'We want to stand with families going through hard times.',
    heading: 'Help Families in Need in Chennai',
    pageHeading: 'Help families in need in Chennai',
    metaDescription:
      'We plan to do social service in Chennai for families in need. This has not started yet. Read the plan, or help blind children in Chennai today.',
    plan: 'Anyone can have a hard month. We plan to do social service in Chennai and stand with families who need support. This programme has not started yet, because we are starting with blind children.',
    primary: { label: 'Choose a gift', href: '/donate' },
    secondary: { label: 'Volunteer with us', href: '/get-involved' },
    cta: {
      lead: 'Start with',
      highlight: 'one child.',
      text: 'Your gift can help with a tool for learning or walking.',
    },
  },
};

/**
 * Photo for a program card or page. The five built-in programs always use their placeholder
 * photo from public/assets (see PROGRAM_EXTRAS); a program added later in the dashboard uses
 * its uploaded cover photo, or the default placeholder if it has none.
 */
export function programImage(slug: string, coverImage?: string | null): { src: string; alt: string } {
  const extras = PROGRAM_EXTRAS[slug];
  if (extras) return { src: extras.image, alt: extras.imageAlt };
  if (coverImage) return { src: coverImage, alt: '' };
  return { src: DEFAULT_PROGRAM_EXTRAS.image, alt: DEFAULT_PROGRAM_EXTRAS.imageAlt };
}

/** For programs added in the dashboard, which have no design text of their own. */
export const DEFAULT_PROGRAM_EXTRAS: ProgramExtras = {
  focusAreas: [],
  image: SITE_IMAGES.childrenSmiling,
  imageAlt: '',
  primary: { label: 'Donate Now', href: '/donate' },
  cta: {
    lead: 'Together, We Can',
    highlight: 'Make a Difference',
    text: 'Your support helps us reach more people who need care, hope and opportunity.',
  },
};
