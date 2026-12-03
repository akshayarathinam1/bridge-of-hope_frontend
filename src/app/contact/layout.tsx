import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

/* The page itself is a client component, which can't export metadata. */
export const metadata = pageMetadata({
  title: 'Contact Us in Royapuram, Chennai',
  description:
    'Call or WhatsApp Bridge of Hope Foundation on +91 98849 35959, email info@bhfoundations.com or send a message. Our office is in Royapuram, Chennai.',
  path: '/contact',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Contact Us', path: '/contact' }])} />
      {children}
    </>
  );
}
