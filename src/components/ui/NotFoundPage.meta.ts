import type { PulseComponentMeta } from "../../types/component";

export const NotFoundPageMeta: PulseComponentMeta = {
  title: "Not Found Page",
  description:
    "Animated 404 Not Found page featuring pointer-reactive spring parallax numerals, a rotating geometric reticle zero, clean recovery actions, and reduced-motion support.",
  tagline: "Animated 404 page with spring parallax numerals and a rotating reticle.",
  category: "Motion",
  badges: ["New", "404", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "animated 404 page react",
    "not found component framer motion",
    "404 page tailwind css",
    "interactive 404 page",
  ],
  features: [
    "Pointer-reactive spring parallax across the 4 · 0 · 4 display numerals.",
    "Rotating dashed geometric reticle standing in for the center zero, clickable to spin back.",
    "Supports custom links or click handlers for both primary and secondary recovery actions.",
    "Optional mono route path readout and full light/dark theme styling.",
  ],
  accessibility: [
    "Semantic section with aria-labelledby pointing to the h1 heading.",
    "Decorative numerals and reticle are marked aria-hidden='true'.",
    "Respects prefers-reduced-motion by disabling parallax drift, rotation, and entrance transforms.",
  ],
  props: [
    { name: "title", type: "string", default: '"Page not found"', description: "Primary heading text." },
    { name: "description", type: "string", description: "Short supporting explanation." },
    { name: "path", type: "string", description: "Optional missing route path rendered in monospace." },
    { name: "primaryLabel", type: "string", default: '"Back home"', description: "Primary action button label." },
    { name: "primaryHref", type: "string", default: '"/"', description: "Primary action URL." },
    { name: "onPrimaryClick", type: "() => void", description: "Optional handler replacing the primary link." },
    { name: "secondaryLabel", type: "string", default: '"Browse components"', description: "Secondary action label." },
    { name: "secondaryHref", type: "string", default: '"/components"', description: "Secondary action URL." },
    { name: "onSecondaryClick", type: "() => void", description: "Optional handler replacing the secondary link." },
    { name: "stiffness", type: "number", default: "240", description: "Spring stiffness for cursor parallax." },
    { name: "damping", type: "number", default: "24", description: "Spring damping for cursor parallax." },
  ],
  usageCode: `import { NotFoundPage } from "@/components/ui/not-found-page";

export default function NotFound() {
  return (
    <NotFoundPage
      title="Page not found"
      description="The link might be outdated, or the page may have moved."
      primaryHref="/"
      secondaryHref="/components"
    />
  );
}`,
};

export default NotFoundPageMeta;
