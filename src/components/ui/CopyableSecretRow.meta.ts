import type { PulseComponentMeta } from "../../types/component";

export const CopyableSecretRowMeta: PulseComponentMeta = {
  title: "Copyable Secret Row",
  description:
    "Masked API key or environment variable row with reveal toggle and stable-width copy confirmation feedback.",
  tagline: "Masked API key row with reveal toggle and zero-shift copy feedback.",
  category: "Inputs",
  badges: ["New", "DevTools", "Inputs", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: [
    "api key input react",
    "copyable secret row",
    "masked token component",
    "tailwind secret field",
  ],
  features: [
    "Shows prefix and suffix while masking the middle of the token.",
    "Smooth vertical fade swap when revealing or hiding the value.",
    "Fixed-width copy button prevents layout shift when switching to Copied.",
  ],
  accessibility: [
    "Clear aria-labels on both reveal and copy buttons.",
    "Respects prefers-reduced-motion on value reveal transitions.",
  ],
  props: [
    { name: "label", type: "string", default: '"API_KEY"', description: "Variable or key name." },
    { name: "secret", type: "string", description: "Secret string to mask, reveal, and copy." },
    { name: "hint", type: "string", default: '"Read-only key"', description: "Short helper text beside the label." },
  ],
  usageCode: `import { CopyableSecretRow } from "@/components/ui/copyable-secret-row";

export function EnvSettings() {
  return <CopyableSecretRow label="API_KEY" secret="example_secret_token_value" />;
}`,
};

export default CopyableSecretRowMeta;
