import AboutContent from './_components/AboutContent';
import { fetchAbout, fetchTeam } from '@/lib/content';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About Our Chennai NGO',
  description:
    'Meet Bridge of Hope Foundation, an NGO in Royapuram, Chennai. We are starting with blind children, and we want you to see how donations are used.',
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
