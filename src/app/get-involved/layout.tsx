import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

/* The page itself is a client component, which can't export metadata. */
export const metadata = pageMetadata({
  title: 'Volunteer in Chennai',
  description:
    'Volunteer in Chennai with Bridge of Hope Foundation. Join our first handover day for blind children, or offer your skills. The form is short.',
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
