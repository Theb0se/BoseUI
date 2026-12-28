import React from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { FeaturedComponentsSection } from "@/components/sections/RecentlyAddedSection";
import { BrowseCategorySection } from "@/components/sections/BrowseCategorySection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { FAQSection } from "@/components/sections/FAQSection";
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
    "animated component library for react",
    "react animated components",
    "react animation library",
    "animated ui library react",
    "react motion components",
    "react micro-interactions library",
    "shadcn animated components",
    "copy paste react animated components",
    "framer motion tailwind components",
    "next.js animated components",
    "react typescript animated ui library",
    "tunable spring physics ui",
    "zero dependency react hooks",
    "design engineer react components",
    "boseui",
  ],
});

const jsonLd = [
  buildOrganizationSchema(),
  buildWebSiteSchema(),
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_CONFIG.url}/#software`,
    name: SITE_CONFIG.brandTitle,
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
  buildFaqSchema([
    {
      question: `What is ${SITE_CONFIG.name}?`,
      answer: `${SITE_CONFIG.name} is an open-source React library of animated components with tunable spring physics and zero-dependency TypeScript hooks, built with Framer Motion and Tailwind CSS.`,
    },
    {
      question: "Why copy-paste components instead of installing an npm package?",
      answer:
        "Copying the component file into your repository means zero runtime package lock-in, full TypeScript ownership, and no fighting library overrides when you customize styles or springs.",
    },
    {
      question: "Can I tune the spring physics before copying?",
      answer:
        "Yes. Interactive component demos let you adjust spring settings such as stiffness, damping, and mass live, and the generated usage snippet updates to match.",
    },
    {
      question: `How do I install ${SITE_CONFIG.name} components?`,
      answer: `Run npx shadcn@latest add ${SITE_CONFIG.url}/r/<component>.json with npm, pnpm, or bun. The source file is copied directly into your project.`,
    },
    {
      question: "Are the hooks really zero-dependency?",
      answer:
        "Yes. Every hook in the hooks directory uses only React and standard browser APIs with SSR safety guards, so you can paste a single TypeScript file with no extra packages.",
    },
    {
      question: `Is ${SITE_CONFIG.name} free to use?`,
      answer: `Yes. ${SITE_CONFIG.name} is open source under the MIT license. You can use it in personal and commercial projects for free.`,
    },
    {
      question: `Does ${SITE_CONFIG.name} support Next.js App Router?`,
      answer:
        "Yes. All components work with the Next.js 14+ App Router, React Server Components, and standard client-side React frameworks.",
    },
  ]),
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Full-bleed Hero Section with Silk Background */}
      <HeroSection />

      <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
        {/* Subsequent content sections */}
        <div className="space-y-24 py-14 sm:space-y-32 sm:py-24">
          <div id="featured-components" className="scroll-mt-16">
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
