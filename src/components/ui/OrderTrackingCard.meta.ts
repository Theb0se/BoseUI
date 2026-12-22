import type { PulseComponentMeta } from "../../types/component";

export const OrderTrackingCardMeta: PulseComponentMeta = {
  title: "Order Tracking Card",
  description: "Fulfillment stepper card showing Placed to Delivered progress with an animated connector line and collapsible tracking log.",
  tagline: "Order tracking stepper with animated line and details drawer.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["order tracking card react", "shipping stepper tailwind", "delivery progress card"],
  features: ["Animated scaleX connector line across fulfillment stages.", "Collapsible tracking timeline with smooth height reveal."],
  accessibility: ["Ordered list stepper and aria-expanded toggle button for tracking details."],
  props: [
    { name: "orderId", type: "string", default: '"#BS-4821"', description: "Order reference number." },
    { name: "carrier", type: "string", default: '"BlueDart Express"', description: "Shipping carrier name." },
    { name: "currentStep", type: "number", default: "2", description: "Zero-based active step index." },
    { name: "steps", type: "TrackingStep[]", default: "DEFAULT_STEPS", description: "Fulfillment stages." },
  ],
  usageCode: `import { OrderTrackingCard } from "@/components/ui/order-tracking-card";\n\nexport function OrderDemo() {\n  return <OrderTrackingCard orderId="#BS-4821" currentStep={2} />;\n}`,
};

export default OrderTrackingCardMeta;
