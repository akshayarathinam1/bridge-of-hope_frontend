import Hero from "@/components/sections/Hero";
import Fundraisers from "@/components/sections/Fundraisers";
import HowWeHelp from "@/components/sections/HowWeHelp";
// import FeaturedCauses from "@/components/sections/FeaturedCauses";
import DonationImpactCard from "@/components/sections/DonationImpactCard";
// import PhotoMosaic from "@/components/sections/PhotoMosaic";
import UpcomingEvents from "@/components/sections/UpcomingEvents";
import FaqSection from "@/components/sections/FaqSection";
import PageInfo from "@/components/sections/PageInfo";
import CtaBanner from "@/components/sections/CtaBanner";
import { fetchHero } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Bridge of Hope Foundation, Chennai | Help Blind Children",
  description:
    "Give a blind child the power to learn: Braille kits, white canes and eye check-ups. Chennai-based Bridge of Hope Foundation shows where every rupee goes.",
  path: "/",
  absoluteTitle: true,
});

/* Banner text comes from the dashboard's Site text page, fundraiser totals from its campaigns. */
export const revalidate = 60;

export default async function Home() {
  const hero = await fetchHero();
  return (
    <main className="min-h-screen bg-white overflow-x-hidden w-full max-w-full" suppressHydrationWarning>
      {/* 1. Hero Section: Display typography, CTA buttons, avatar stack */}
      <Hero hero={hero} />

      {/* 2. Fundraisers: what blind children need, with real totals */}
      <Fundraisers />

      {/* 3. How We Help: the active programme only */}
      <HowWeHelp />

      {/* 5. Featured Causes: Campaign cards with progress bars and donation CTAs */}
      {/* <FeaturedCauses /> */}

      {/* 6. Donate form and "See where every rupee goes" box */}
      <DonationImpactCard />

      {/* How donating works, with links to the main pages */}
      <PageInfo page="home" />

      {/* 7. Photo Mosaic: hidden until there are 4 to 6 real, captioned photos with consent */}
      {/* <PhotoMosaic /> */}

      {/* 8. Upcoming Events: hidden until the dashboard has a real one */}
      <UpcomingEvents />

      {/* 9. FAQ Section: Image + interactive accordion */}
      <FaqSection />

      {/* 10. CTA Banner */}
      <CtaBanner />
    </main>
  );
}

