import PaymentFailedContent from './_components/PaymentFailedContent';

export const metadata = {
  title: 'Payment Not Completed | Bridge of Hope',
  description: "Your payment didn't go through. You can try again.",
  robots: { index: false, follow: false },
};

export default function PaymentFailedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-20">
      <PaymentFailedContent />
    </main>
  );
}
