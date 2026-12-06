import { Suspense } from 'react';
import PaymentProcessingContent from './_components/PaymentProcessingContent';

export const metadata = {
  title: 'Confirming Payment | Bridge of Hope',
  description: 'We are confirming your payment.',
  robots: { index: false, follow: false },
};

export default function PaymentProcessingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-20">
      {/* The static export needs a Suspense boundary around useSearchParams. */}
      <Suspense>
        <PaymentProcessingContent />
      </Suspense>
    </main>
  );
}
