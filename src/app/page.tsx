import React from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { SponsorsSection } from "@/components/sections/SponsorsSection";
import { FeaturedComponentsSection } from "@/components/sections/RecentlyAddedSection";
import { BrowseCategorySection } from "@/components/sections/BrowseCategorySection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { HOME_FAQS } from "@/components/sections/home-faq-data";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildFaqSchema,
} from "@/lib/schema";

export const metadata = buildMetadata({
  title: SITE_CONFIG.brandTitle,
  description: SITE_CONFIG.description,
  path: "/",
  absoluteTitle: true,
  keywords: [
    "React UI components",
    "animated React components",
    "Framer Motion components",
    "Tailwind CSS components",
    "motion UI components",
    "copy-paste React components",
    "shadcn animated components",
    "Next.js App Router components",
    "TypeScript React hooks",
    "BoseUI",
  ],
});

const jsonLd = [
  buildOrganizationSchema(),
  buildWebSiteSchema(),
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_CONFIG.url}/#software`,
    name: SITE_CONFIG.name,
    alternateName: "Bose UI",
    operatingSystem: "Any",
    applicationCategory: "DeveloperApplication",
    url: SITE_CONFIG.url,
    license: "https://opensource.org/licenses/MIT",
    isAccessibleForFree: true,
    inLanguage: "en-US",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      "@id": `${SITE_CONFIG.url}/#author`,
      name: SITE_CONFIG.author.name,
      url: SITE_CONFIG.author.portfolio,
    },
    publisher: {
      "@id": `${SITE_CONFIG.url}/#organization`,
    },
    description: SITE_CONFIG.description,
  },
  buildFaqSchema(HOME_FAQS),
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection />

      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        <div className="space-y-24 py-16 sm:space-y-32 sm:py-24">
          <SponsorsSection />
          <div id="featured-components" className="scroll-mt-20">
            <span id="recently-added" className="sr-only" />
            <FeaturedComponentsSection />
          </div>
          <BrowseCategorySection />
          <HowItWorksSection />
          <FAQSection />
        </div>
      </div>
    </>
  );
}
