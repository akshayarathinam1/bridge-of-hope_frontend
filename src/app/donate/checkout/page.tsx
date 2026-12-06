import CheckoutContent from './_components/CheckoutContent';

export const metadata = {
  title: 'Review & Pay | Bridge of Hope',
  description: 'Check your donation and pay securely.',
  // Holds the donor's own details: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-white">
      <CheckoutContent />
    </main>
  );
}
