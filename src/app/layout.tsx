import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CampaignDeadlineProvider, DeadlineBar } from "@/components/CampaignDeadline";
import { BLIND_CAMPAIGN_SLUG } from "@/lib/campaign";
import { fetchFundraiserStatus } from "@/lib/fundraisers";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import LiveContentRefresh from "@/components/LiveContentRefresh";
import { isBankTransferMode } from "@/lib/payments";
import JsonLd from "@/components/JsonLd";
import { ORGANIZATION_JSON_LD, SITE_NAME, SITE_URL } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

/* Each page sets its own title, description and canonical with pageMetadata() in src/lib/seo.ts. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    "Help a blind child in Chennai learn by touch: Braille kits, white canes and eye check-ups.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const campaign = await fetchFundraiserStatus(BLIND_CAMPAIGN_SLUG);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/*
          Strip external browser extension attributes (e.g. rtrvr-ls) before React hydration to prevent mismatches.
          next/script with beforeInteractive puts this in the server HTML; a raw <script> here makes React warn
          that scripts inside components never run on the client.
        */}
        <Script
          id="strip-extension-attrs"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                function cleanExtensionAttrs() {
                  var els = document.querySelectorAll('[rtrvr-ls]');
                  for (var i = 0; i < els.length; i++) {
                    els[i].removeAttribute('rtrvr-ls');
                  }
                }
                cleanExtensionAttrs();
                var observer = new MutationObserver(function(mutations) {
                  for (var i = 0; i < mutations.length; i++) {
                    var m = mutations[i];
                    if (m.type === 'attributes' && m.attributeName && m.attributeName.indexOf('rtrvr') === 0) {
                      m.target.removeAttribute(m.attributeName);
                    }
                  }
                });
                observer.observe(document.documentElement, { attributes: true, subtree: true });
                window.addEventListener('DOMContentLoaded', cleanExtensionAttrs);
                window.addEventListener('load', function() {
                  setTimeout(function() { observer.disconnect(); }, 1500);
                }, { once: true });
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${inter.className} min-h-screen flex flex-col bg-white text-brand-black antialiased selection:bg-brand-red selection:text-white`}
      >
        <JsonLd data={ORGANIZATION_JSON_LD} />
        <CampaignDeadlineProvider value={campaign?.deadline ?? null}>
        <Navbar />
        <div className="flex-1 flex flex-col" suppressHydrationWarning>
          {children}
        </div>
        <Footer />
        <DeadlineBar />
        </CampaignDeadlineProvider>
        <WhatsAppButton />
        <LiveContentRefresh />

        {/* Razorpay Checkout SDK — loaded lazily, and not at all while donations go by bank transfer */}
        {!isBankTransferMode && (
          <Script
            src="https://checkout.razorpay.com/v1/checkout.js"
            strategy="lazyOnload"
          />
        )}
      </body>
    </html>
  );
}
