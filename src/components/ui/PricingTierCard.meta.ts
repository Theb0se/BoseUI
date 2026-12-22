import type { PulseComponentMeta } from "../../types/component";

export const PricingTierCardMeta: PulseComponentMeta = {
  title: "Pricing Tier Card",
  description: "SaaS pricing card with monthly/annual billing toggle, animated numeric price flip, feature checklist, and recommended styling.",
  tagline: "Pricing tier card with animated monthly/annual price flip.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["pricing card react", "saas pricing tier tailwind", "animated price toggle"],
  features: ["Animated price swap via AnimatePresence popLayout.", "Monthly/annual toggle and recommended border treatment."],
  accessibility: ["Semantic article with visible focus rings on billing toggle and CTA."],
  props: [
    { name: "name", type: "string", default: '"Pro"', description: "Plan name." },
    { name: "monthlyPrice", type: "number", default: "24", description: "Monthly rate." },
    { name: "annualPrice", type: "number", default: "19", description: "Annualized monthly rate." },
    { name: "recommended", type: "boolean", default: "true", description: "Highlights the card." },
  ],
  usageCode: `import { PricingTierCard } from "@/components/ui/pricing-tier-card";\n\nexport function PricingDemo() {\n  return <PricingTierCard name="Pro" monthlyPrice={24} annualPrice={19} />;\n}`,
};

export default PricingTierCardMeta;
