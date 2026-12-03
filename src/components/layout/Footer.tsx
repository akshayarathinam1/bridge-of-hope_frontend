import Link from "next/link";
import Image from "next/image";
import {
  FiFacebook,
  FiInstagram,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";
import { FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { INITIATIVES_HREF, INITIATIVE_LINKS } from "@/lib/initiatives";
import { TRUST } from "@/lib/campaign";
import { POLICIES, policiesVisible } from "@/lib/policies";
import type { SiteInfo } from "@/types/api";

const quickLinks = [
  { label: "About Us", href: "/about" },
  { label: "Our Initiatives", href: INITIATIVES_HREF },
  { label: "Updates", href: "/updates" },
  { label: "Contact Us", href: "/contact" },
  { label: "Donate Now", href: "/donate" },
];

const socials = [
  { icon: FaWhatsapp, href: "https://wa.me/919884935959?text=Hello%20Bridge%20of%20Hope", label: "WhatsApp" },
  { icon: FiFacebook, href: "https://www.facebook.com/profile.php?id=61595950105175", label: "Facebook" },
  { icon: FaXTwitter, href: "https://x.com/bridgeofhope_", label: "X" },
  { icon: FiInstagram, href: "https://www.instagram.com/bridge.ofhope.foundation/", label: "Instagram" },
];

/* Contact details are the same as on the Contact page (src/app/contact/page.tsx). */
const DEFAULT_SITE_INFO: SiteInfo = {
  name: "Bridge of Hope",
  email: "info@bhfoundations.com",
  phone: "+91 98849 35959",
  address: "No 58/113, 1st Floor, East Madha Church Street, Royapuram, Chennai – 600013, Tamil Nadu, India",
  pan: "",
  registration_80g: "",
  registration_12a: "",
  darpan_id: "",
};

export default async function Footer() {
  let siteInfo = DEFAULT_SITE_INFO;
  try {
    const data = await apiFetch<SiteInfo>('/content/site-info/', {}, 300);
    if (data && data.name) {
      // Phone, email and address always match the Contact page; the backend's ORG_* settings
      // can still hold example placeholders (e.g. "+91-XXXXXXXXXX").
      siteInfo = {
        ...data,
        email: DEFAULT_SITE_INFO.email,
        phone: DEFAULT_SITE_INFO.phone,
        address: DEFAULT_SITE_INFO.address,
      };
    }
  } catch {
    // Graceful fallback to default site info
  }

  // Clean phone number for tel: link
  const phoneClean = siteInfo.phone.replace(/[^\d+]/g, "");

  return (
    <footer className="relative bg-[#222A59] text-white overflow-hidden">
      {/* Background Image and Hero-matched white + blue overlays */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/close-up-people-volunteer-teamwork-join-hands-togetherstack-handsunity-teamwork-volunteering-conceptual.jpg"
          alt=""
          fill
          className="object-cover object-center opacity-40 mix-blend-luminosity"
        />
        {/* Blue mixed with white gradient overlays identical to hero */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#222A59]/85 via-[#2e3870]/65 to-white/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#222A59]/75 via-[#222A59]/40 to-white/25" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.25)_0%,_transparent_65%)]" />
      </div>
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent z-10" />

      {/* Main Footer */}
      <div className="container-site relative z-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-5" aria-label="Bridge of Hope home">
              <div className="bg-white rounded-2xl p-3 inline-flex items-center justify-center shadow-lg border border-white">
                <Image
                  src="/assets/bh-logo.png"
                  alt={siteInfo.name}
                  width={260}
                  height={260}
                  className="h-32 md:h-36 w-auto object-contain"
                  unoptimized
                />
              </div>
            </Link>
            <p className="text-white/80 text-sm leading-relaxed mb-6">
              Building hope for children, elders and families.
              {TRUST.regNo && <> Registered trust · Reg. No. {TRUST.regNo}</>}
              {TRUST.pan && <> · PAN {TRUST.pan}</>}
            </p>
            {/* Socials with crisp white pill buttons */}
            <div className="flex items-center gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-11 h-11 md:w-9 md:h-9 flex items-center justify-center rounded-full bg-white text-brand-black hover:bg-brand-red hover:text-white shadow-md border border-white/40 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase text-white mb-5 flex items-center gap-2">
              <span className="w-1.5 h-3 rounded-full bg-white/90" />
              Quick Links
            </h3>
            <ul className="-my-3 md:-my-1.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 hover:text-white transition-colors duration-200 py-3 md:py-1.5 flex items-center gap-2 group"
                  >
                    <span className="block w-1.5 h-1.5 rounded-full bg-brand-red opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Initiatives */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase text-white mb-5 flex items-center gap-2">
              <span className="w-1.5 h-3 rounded-full bg-white/90" />
              Initiatives
            </h3>
            <ul className="-my-3 md:-my-1.5">
              {INITIATIVE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 hover:text-white transition-colors duration-200 py-3 md:py-1.5 flex items-center gap-2 group"
                  >
                    <span className="block w-1.5 h-1.5 rounded-full bg-brand-red opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact with white glass cards */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase text-white mb-5 flex items-center gap-2">
              <span className="w-1.5 h-3 rounded-full bg-white/90" />
              Contact Us
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href={`mailto:${siteInfo.email}`}
                  className="flex items-center gap-3 text-sm text-white/85 hover:text-white transition-colors group p-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 shadow-sm"
                >
                  <span className="w-7 h-7 rounded-lg bg-white text-brand-black flex items-center justify-center flex-shrink-0 shadow-sm">
                    <FiMail className="w-3.5 h-3.5 text-brand-red" aria-hidden="true" />
                  </span>
                  <span className="truncate">{siteInfo.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${phoneClean.replace("+", "")}?text=Hello%20Bridge%20of%20Hope`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-white/90 hover:text-white transition-colors group p-2.5 rounded-xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/40 shadow-sm"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#25D366] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <FaWhatsapp className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">Chat on WhatsApp</span>
                    <span className="font-semibold text-white">{siteInfo.phone}</span>
                  </div>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${phoneClean}`}
                  className="flex items-center gap-3 text-sm text-white/85 hover:text-white transition-colors group p-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 shadow-sm"
                >
                  <span className="w-7 h-7 rounded-lg bg-white text-brand-black flex items-center justify-center flex-shrink-0 shadow-sm">
                    <FiPhone className="w-3.5 h-3.5 text-brand-red" aria-hidden="true" />
                  </span>
                  <span>
                    {siteInfo.phone}
                    {TRUST.phoneHours && <span className="block text-xs text-white/75">{TRUST.phoneHours}</span>}
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-white/85 p-2.5 rounded-xl bg-white/10 border border-white/15 shadow-sm">
                <span className="w-7 h-7 rounded-lg bg-white text-brand-black flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5">
                  <FiMapPin className="w-3.5 h-3.5 text-brand-red" aria-hidden="true" />
                </span>
                <span>{siteInfo.address}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar with white tint */}
      <div className="border-t border-white/20 bg-white/5 backdrop-blur-sm">
        <div className="container-site py-5 flex flex-col items-center justify-center text-center">
          {policiesVisible && (
            <nav aria-label="Policies" className="mb-2 text-xs text-white/75">
              {POLICIES.map((p) => (
                <Link key={p.slug} href={`/${p.slug}`} className="inline-block px-2 py-3 md:py-1.5 hover:text-white underline underline-offset-2">
                  {p.title}
                </Link>
              ))}
            </nav>
          )}
          <p className="text-xs text-white/75">
            &copy; {new Date().getFullYear()} {siteInfo.name}. All rights reserved. Some photos on this site are for illustration.
          </p>
        </div>
      </div>
    </footer>
  );
}
