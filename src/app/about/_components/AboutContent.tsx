import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import Button from "@/components/ui/Button";
import PageInfo from "@/components/sections/PageInfo";
import HowWeHelp from "@/components/sections/HowWeHelp";
import { ABOUT_PARAGRAPHS, TRUST_DETAILS } from "@/lib/campaign";
import { paragraphs, parseTitledLines, splitHighlight, type AboutContent as AboutText } from "@/lib/content";
import type { TeamMember } from "@/types/api";
import { FiArrowUpRight, FiHeart, FiFeather, FiShield, FiUserCheck, FiUsers } from "react-icons/fi";
import { SITE_IMAGES } from '@/lib/images';

/* Shown until the dashboard's Site text → About page → Values is filled in. */
const DEFAULT_VALUES = [
  { title: "Dignity", desc: "We help people. We do not pity them." },
  { title: "Honesty", desc: "We say what has started and what is still a plan." },
  { title: "Listening", desc: "We ask what a child needs before we buy." },
];
const VALUE_ICONS = [FiHeart, FiFeather, FiShield, FiUserCheck, FiUsers];

/**
 * The About page in four sections: our story, what we stand for (mission, vision, values and the team
 * when one is listed), where we go next, and quick facts. Story, Mission, Vision and Values come from
 * the dashboard's Site text → About page, and the team from Team.
 */
export default function AboutContent({ about, team }: { about: AboutText; team: TeamMember[] }) {
  const story = about.story;
  const storyParas = paragraphs(story?.content);
  const [storyLead, storyHighlight] = story ? splitHighlight(story.title) : ["", ""];
  const bodyParas = story ? storyParas : ABOUT_PARAGRAPHS;
  const mission = about.mission;
  const vision = about.vision;
  const dashboardValues = parseTitledLines(about.values?.content);
  const values = (dashboardValues.length ? dashboardValues : DEFAULT_VALUES).map((v, i) => ({ ...v, icon: VALUE_ICONS[i % VALUE_ICONS.length] }));
  return (
    <main className="min-h-screen bg-white text-brand-black">
      <PageHeader
        title="About Bridge of Hope Foundation"
        subtitle="At Bridge of Hope, we believe that every person deserves the opportunity to live with dignity, hope, and purpose."
        breadcrumb="About Us"
      />

      {/* 1. Our story: text and trust details beside one photo. */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <SectionLabel>Our story</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight mb-6">
              {story ? (
                <>
                  {storyLead && <>{storyLead}{" "}</>}
                  <span className="text-brand-orange">{storyHighlight}</span>
                </>
              ) : (
                <>
                  One clear promise:{" "}
                  <span className="text-brand-orange">you can see where every rupee goes.</span>
                </>
              )}
            </h2>
            {bodyParas.map((para, i) => (
              <p key={i} className="text-base sm:text-lg text-gray-600 leading-relaxed mb-4">
                {para}
              </p>
            ))}

            {TRUST_DETAILS.length > 0 && (
              <dl className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
                {TRUST_DETAILS.map((row) => (
                  <div key={row.label} className="py-3 text-sm sm:grid sm:grid-cols-3 sm:gap-4">
                    <dt className="text-gray-500">{row.label}</dt>
                    <dd className="sm:col-span-2 font-medium text-brand-black">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
              <Button href="/donate" size="lg" className="w-full sm:w-auto">
                Help a blind child
              </Button>
              <Link
                href="/get-involved"
                className="inline-flex items-center gap-2 text-base font-semibold text-brand-black underline-offset-4 hover:underline"
              >
                Volunteer with us
                <FiArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-[4/5] rounded-xl overflow-hidden bg-gray-100">
            <Image
              src={story?.image || SITE_IMAGES.childrenSmiling}
              alt={story?.image ? "" : "Teacher sitting with four smiling children"}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. What we stand for: mission and vision side by side, values below, then the team if listed. */}
      <section className="py-16 sm:py-24 bg-white border-t border-gray-100">
        <div className="container-site">
          <div className="max-w-2xl mb-10 sm:mb-14">
            <SectionLabel>What we stand for</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight">
              Our mission, vision and values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 pb-12 mb-12 border-b border-gray-200">
            <div>
              <p className="text-sm font-semibold text-brand-orange mb-2">Our mission</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-brand-black mb-3">
                {mission?.title || "Turning compassion into action"}
              </h3>
              {(mission ? paragraphs(mission.content) : [
                "To support people in need with care and respect, starting with blind children in Chennai.",
              ]).map((para, i) => (
                <p key={i} className="text-base text-gray-600 leading-relaxed mb-3">{para}</p>
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-orange mb-2">Our vision</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-brand-black mb-3">
                {vision?.title || "A future filled with hope"}
              </h3>
              {(vision ? paragraphs(vision.content) : [
                "A world where everyone has the opportunity to live with dignity, hope and a better future.",
              ]).map((para, i) => (
                <p key={i} className="text-base text-gray-600 leading-relaxed mb-3">{para}</p>
              ))}
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((val) => (
              <li key={val.title} className="flex gap-4">
                <val.icon className="w-5 h-5 mt-1 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-semibold text-brand-black mb-1">{val.title}</h3>
                  {val.desc && <p className="text-sm text-gray-600 leading-relaxed">{val.desc}</p>}
                </div>
              </li>
            ))}
          </ul>

          {/* Site text → Team; shown only when someone is listed. */}
          {team.length > 0 && (
            <div className="mt-14 pt-12 border-t border-gray-200">
              <h3 className="text-xl sm:text-2xl font-semibold text-brand-black mb-8">Our team</h3>
              <ul className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {team.map((member) => (
                  <li key={member.id ?? member.name}>
                    <div className="relative w-20 h-20 mb-4 rounded-full overflow-hidden bg-gray-50 border border-gray-200 flex items-center justify-center text-2xl font-semibold text-brand-orange">
                      {member.photo ? (
                        <Image src={member.photo} alt={member.name} fill className="object-cover" sizes="80px" />
                      ) : (
                        <span aria-hidden>{member.name.trim().charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <p className="text-base font-semibold text-brand-black">{member.name}</p>
                    <p className="text-sm text-gray-500 mb-2">{member.role}</p>
                    {member.bio && <p className="text-sm text-gray-600 leading-relaxed">{member.bio}</p>}
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-sm font-semibold text-brand-black hover:underline underline-offset-4"
                      >
                        LinkedIn <FiArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* 3. The programmes planned after the blind children campaign. */}
      <HowWeHelp />

      {/* 4. Quick facts: address, who we help first, how to check our work, how to reach us. */}
      <PageInfo page="about" />
    </main>
  );
}
