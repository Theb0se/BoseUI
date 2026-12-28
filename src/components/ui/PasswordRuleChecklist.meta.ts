import type { PulseComponentMeta } from "../../types/component";

export const PasswordRuleChecklistMeta: PulseComponentMeta = {
  title: "Password Rule Checklist",
  description:
    "Password input with a segmented strength bar, visibility toggle, and spring-animated requirement rows that check off live as criteria pass.",
  tagline: "Password input with animated strength segments and live rule checks.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "password strength meter react",
    "password checklist framer motion",
    "password rules ui",
    "tailwind password input",
  ],
  features: [
    "Four-segment strength bar animated with scaleX springs and accessible status text.",
    "Requirement rows spring from hollow circles to emerald checkmarks as each rule passes.",
    "Supports custom validation rule arrays, controlled or uncontrolled values, and show/hide toggle.",
  ],
  accessibility: [
    "Links the input to its checklist with aria-describedby.",
    "Announces strength changes via aria-live='polite'.",
    "Disables spring animations when prefers-reduced-motion is enabled.",
  ],
  props: [
    { name: "value", type: "string", description: "Controlled password string." },
    { name: "defaultValue", type: "string", default: '""', description: "Initial password when uncontrolled." },
    { name: "label", type: "string", default: '"New password"', description: "Label rendered above the input." },
    { name: "placeholder", type: "string", default: '"Enter a password"', description: "Input placeholder text." },
    { name: "rules", type: "PasswordRule[]", description: "Custom array of { id, label, test } rules." },
    { name: "onValueChange", type: "(nextValue: string) => void", description: "Fired when the input changes." },
  ],
  usageCode: `import { PasswordRuleChecklist } from "@/components/ui/password-rule-checklist";

export function ResetPasswordField() {
  return <PasswordRuleChecklist label="Create password" />;
}`,
};

export default PasswordRuleChecklistMeta;
