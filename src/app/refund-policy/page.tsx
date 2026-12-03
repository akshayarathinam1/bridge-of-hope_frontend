import PolicyPage, { policyMetadata } from '@/components/sections/PolicyPage';

export const metadata = policyMetadata('refund-policy');

export default function RefundPage() {
  return <PolicyPage slug="refund-policy" />;
}
