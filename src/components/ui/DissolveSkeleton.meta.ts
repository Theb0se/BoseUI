import type { PulseComponentMeta } from "../../types/component";

export const DissolveSkeletonMeta: PulseComponentMeta = {
  title: "Dissolve Skeleton",
  description:
    "Skeleton loader whose placeholders dissolve smoothly into real content in reading order (avatar, title, metadata, and body) with aria-busy status.",
  tagline: "Skeleton placeholders that dissolve into real content in reading order.",
  category: "Motion",
  badges: ["New", "Loading", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "skeleton loader react",
    "animated skeleton dissolve",
    "framer motion skeleton",
    "tailwind skeleton",
  ],
  features: [
    "Dissolves each slot in natural top-to-bottom reading order.",
    "Supports controlled loading prop or automatic demo resolution with Replay.",
    "Respects prefers-reduced-motion.",
  ],
  accessibility: [
    "Exposes aria-busy and aria-live='polite' during loading transitions.",
  ],
  props: [
    { name: "loading", type: "boolean", description: "Controlled loading state." },
    { name: "autoResolveMs", type: "number", default: "1400", description: "Delay before resolving in demo mode." },
    { name: "className", type: "string", description: "Optional Tailwind classes." },
  ],
  usageCode: `import { DissolveSkeleton } from "@/components/ui/dissolve-skeleton";

export function ArticleCard({ loading }: { loading: boolean }) {
  return <DissolveSkeleton loading={loading} />;
}`,
};

export default DissolveSkeletonMeta;
