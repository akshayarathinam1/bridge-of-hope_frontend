import AboutContent from './_components/AboutContent';
import { fetchAbout, fetchTeam } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About Us',
  description:
    'Bridge of Hope Foundation is based in Royapuram, Chennai. Read our story, mission and values, and our promise that you can see where every rupee goes.',
  path: '/about',
});

/* Text and team come from the dashboard's Site text page. */
export const revalidate = 60;

export default async function AboutPage() {
  const [about, team] = await Promise.all([fetchAbout(), fetchTeam()]);
  return <AboutContent about={about} team={team} />;
}
