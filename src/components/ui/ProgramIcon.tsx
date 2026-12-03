import {
  FiActivity,
  FiAward,
  FiBookOpen,
  FiHeart,
  FiHome,
  FiSmile,
  FiStar,
  FiSun,
  FiUsers,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';

const FI_ICONS: Record<string, IconType> = {
  FiActivity, FiAward, FiBookOpen, FiHeart, FiHome, FiSmile, FiStar, FiUsers,
};

/* The dashboard's Icon field holds emojis; these are drawn as line icons in the text colour instead. */
const EMOJI_ICONS: Record<string, IconType> = {
  '🎓': FiBookOpen, '🏠': FiHome, '🤝': FiSun, '🩺': FiActivity, '🌱': FiUsers,
};

/**
 * A program's icon from the dashboard: an icon name like "FiBookOpen", or an emoji, which is
 * swapped for the matching line icon. Falls back to a heart.
 */
export default function ProgramIcon({ icon, className }: { icon?: string | null; className?: string }) {
  const value = icon?.trim() ?? '';
  const Icon = FI_ICONS[value] ?? EMOJI_ICONS[value] ?? FiHeart;
  return <Icon className={className} aria-hidden="true" />;
}
