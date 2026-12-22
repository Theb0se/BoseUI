import type { PulseComponentMeta } from "../../types/component";

export const AddToCartButtonMeta: PulseComponentMeta = {
  title: "Add To Cart Button",
  description:
    "E-commerce Add to Cart button that arcs an item indicator into the cart icon and bumps the count badge with a spring.",
  tagline: "Add to Cart button with curved arc flight and spring count bump.",
  category: "Buttons",
  badges: ["New", "E-Commerce", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: [
    "add to cart button react",
    "fly to cart animation",
    "framer motion ecommerce button",
    "tailwind cart button",
  ],
  features: [
    "Launches a curved arc item indicator into the cart on each click.",
    "Bumps the tabular cart badge counter with a snappy spring on arrival.",
    "Rapid clicks spawn independent flights without blocking interaction.",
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
