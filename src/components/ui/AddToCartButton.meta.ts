import type { PulseComponentMeta } from "../../types/component";

export const AddToCartButtonMeta: PulseComponentMeta = {
  title: "Add To Cart Button",
  description:
    "Single morphing Add to Cart button that transforms into a compact cart capsule, drops an item into the bag with a catch bounce, shows Added confirmation, and updates its count badge.",
  tagline: "Single morphing Add to Cart button with drop-in cart animation.",
  category: "Buttons",
  badges: ["New", "E-Commerce", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "add to cart button react",
    "morphing cart button",
    "drop into cart animation",
    "framer motion ecommerce button",
    "tailwind cart button",
  ],
  features: [
    "Single button morphs smoothly from Add to cart → compact cart capsule → Added confirmation.",
    "Drops a small item indicator directly into the bag icon with a catch bounce.",
    "Shows and bumps the tabular count badge cleanly after each addition.",
  ],
  accessibility: [
    "Announces updated cart count via aria-live='polite'.",
    "Skips arc flight and immediately increments count when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "label", type: "string", default: '"Add to cart"', description: "Idle button label." },
    { name: "addedLabel", type: "string", default: '"Added"', description: "Brief confirmation label." },
    { name: "defaultCount", type: "number", default: "2", description: "Starting item count." },
    { name: "onAdd", type: "(nextCount: number) => void", description: "Callback fired when an item is added." },
  ],
  usageCode: `import { AddToCartButton } from "@/components/ui/add-to-cart-button";

export function ProductAction() {
  return <AddToCartButton defaultCount={0} onAdd={(n) => console.log("cart:", n)} />;
}`,
};

export default AddToCartButtonMeta;
