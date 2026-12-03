/** The "Our Initiatives" menu (navbar, footer, How We Help) and the icons for the blind campaign gifts. */
import type { IconType } from 'react-icons';
import { FiActivity, FiBookOpen, FiEye, FiGift, FiHome, FiNavigation, FiSun, FiUsers } from 'react-icons/fi';

export const FUNDRAISER_ICONS: Record<string, IconType> = {
  'blind-new-dresses': FiGift,
  'blind-braille-kits': FiBookOpen,
  'blind-white-canes': FiNavigation,
  'blind-eye-check-ups': FiEye,
};

export const INITIATIVES_HREF = '/programs';
export const BLIND_PAGE_HREF = '/programs/blind-children';

export const INITIATIVE_LINKS: { label: string; desc: string; href: string; icon: IconType }[] = [
  { label: 'Elder Care', desc: 'Care, comfort and dignity', href: '/programs/elderly-care', icon: FiSun },
  { label: 'Education', desc: 'A chance for every child to learn', href: '/programs/education', icon: FiBookOpen },
  { label: 'Child & Orphan Care', desc: 'Support for children in need', href: '/programs/child-orphan-care', icon: FiHome },
  { label: 'Blind Children', desc: 'Dresses, Braille kits, canes and eye check-ups', href: BLIND_PAGE_HREF, icon: FiEye },
  { label: 'Medical Care', desc: 'Help with essential healthcare', href: '/programs/medical-support', icon: FiActivity },
  { label: 'Social Service', desc: 'A helping hand when it matters', href: '/programs/social-services', icon: FiUsers },
];
