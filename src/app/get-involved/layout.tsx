import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

/* The page itself is a client component, which can't export metadata. */
export const metadata = pageMetadata({
  title: 'Volunteer in Chennai',
  description:
    'Volunteer with Bridge of Hope Foundation, Chennai. Choose an area such as education, share your details and our team will contact you about next steps.',
  path: '/get-involved',
});

export default function GetInvolvedLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Get Involved', path: '/get-involved' }])} />
      {children}
    </>
  );
}
