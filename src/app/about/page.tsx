import AboutContent from './_components/AboutContent';
import { fetchAbout, fetchTeam } from '@/lib/content';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About Our Chennai NGO',
  description:
    'Bridge of Hope Foundation is based in Royapuram, Chennai. Read our story, mission and values, and our promise that you can see where every rupee goes.',
  path: '/about',
});

/* Text and team come from the dashboard's Site text page. */
export const revalidate = 60;

export default async function AboutPage() {
  const [about, team] = await Promise.all([fetchAbout(), fetchTeam()]);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'About Us', path: '/about' }])} />
      <AboutContent about={about} team={team} />
    </>
  );
}
