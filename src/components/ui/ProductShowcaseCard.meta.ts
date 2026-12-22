import type { PulseComponentMeta } from "../../types/component";

export const ProductShowcaseCardMeta: PulseComponentMeta = {
  title: "Product Showcase Card",
  description: "Product card with interactive color-swatch selector that crossfades the variant preview and updates the selected finish.",
  tagline: "Product card with crossfading swatch variants.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["product card react", "color swatch card tailwind", "ecommerce variant card"],
  features: ["Smooth crossfade preview on swatch change.", "Accessible radiogroup swatch selector with inline add feedback."],
  accessibility: ["Radiogroup semantics with aria-checked and visible focus rings on swatches."],
  props: [
    { name: "title", type: "string", default: '"Studio Desk Lamp"', description: "Product name." },
    { name: "price", type: "string", default: '"$148"', description: "Base formatted price." },
    { name: "variants", type: "ProductVariant[]", default: "DEFAULT_VARIANTS", description: "Finish options with swatches and surface colors." },
    { name: "onAdd", type: "(variant) => void", default: "undefined", description: "Called when Add to bag is clicked." },
  ],
  usageCode: `import { ProductShowcaseCard } from "@/components/ui/product-showcase-card";\n\nexport function ProductDemo() {\n  return <ProductShowcaseCard title="Studio Desk Lamp" price="$148" />;\n}`,
};

export default ProductShowcaseCardMeta;
