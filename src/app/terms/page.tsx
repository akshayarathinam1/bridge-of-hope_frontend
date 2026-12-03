import PolicyPage, { policyMetadata } from '@/components/sections/PolicyPage';

export const metadata = policyMetadata('terms');

export default function TermsPage() {
  return <PolicyPage slug="terms" />;
}
