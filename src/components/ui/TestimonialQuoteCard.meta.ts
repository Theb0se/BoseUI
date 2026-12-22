import type { PulseComponentMeta } from "../../types/component";

export const TestimonialQuoteCardMeta: PulseComponentMeta = {
  title: "Testimonial Quote Card",
  description: "Quote card with subtle quotation mark reveal and smooth author/company crossfade when cycling quotes.",
  tagline: "Quote card with crossfading author and previous/next controls.",
  category: "Cards",
  badges: ["New", "Cards", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: true,
  keywords: ["testimonial card react", "quote carousel tailwind", "animated quote card"],
  features: ["Directional quote crossfade with AnimatePresence.", "Author avatar and role transition with keyboard-accessible controls."],
  accessibility: ["Semantic blockquote, tablist indicators, and labeled previous/next buttons."],
  props: [
    { name: "items", type: "TestimonialItem[]", default: "DEFAULT_ITEMS", description: "Array of quotes with author metadata." },
    { name: "className", type: "string", default: "undefined", description: "Additional class names." },
  ],
  usageCode: `import { TestimonialQuoteCard } from "@/components/ui/testimonial-quote-card";\n\nexport function QuoteDemo() {\n  return <TestimonialQuoteCard />;\n}`,
};

export default TestimonialQuoteCardMeta;
