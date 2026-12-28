import type { PulseComponentMeta } from "../../types/component";

export const PhoneInputMeta: PulseComponentMeta = {
  title: "Phone Input",
  description: "Animated international phone input with searchable country code dropdown, per-country min/max digit validation, live progress bar, and boundary shake feedback.",
  tagline: "Phone input with country selector and live min/max length validator.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-28",
  featured: true,
  keywords: ["phone input react", "country code selector tailwind", "phone number validator component"],
  features: ["Searchable country selector with 15 built-in countries and flags.", "Per-country min/max digit enforcement with shake feedback at max length.", "Smooth scaleX progress bar and live E.164 validity readout."],
  accessibility: ["Uses aria-expanded, listbox/option roles, aria-invalid, and aria-live validation hints."],
  props: [
    { name: "label", type: "string", default: '"Phone number"', description: "Visible field label." },
    { name: "defaultCountry", type: "string", default: '"IN"', description: "Default ISO country code." },
    { name: "minLength", type: "number", default: "country.minLength", description: "Optional minimum digit override." },
    { name: "maxLength", type: "number", default: "country.maxLength", description: "Optional maximum digit override." },
    { name: "onChange", type: "(val: PhoneInputChangeValue) => void", default: "undefined", description: "Receives country, dialCode, nationalNumber, e164, and isValid." },
  ],
  usageCode: `import { PhoneInput } from "@/components/ui/phone-input";\n\nexport function PhoneInputDemo() {\n  return <PhoneInput defaultCountry="IN" />;\n}`,
};

export default PhoneInputMeta;
