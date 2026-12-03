import PolicyPage, { policyMetadata } from '@/components/sections/PolicyPage';

export const metadata = policyMetadata('privacy-policy');

export default function PrivacyPage() {
  return <PolicyPage slug="privacy-policy" />;
}
