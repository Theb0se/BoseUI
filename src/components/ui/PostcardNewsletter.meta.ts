import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Postcard Newsletter",
  description:
    "Animated newsletter subscription card with email validation, optimistic dispatch state, and a flying postcard plane gliding across a curved contrail on success.",
  tagline: "Newsletter signup card that launches an animated postcard plane on subscribe.",
  category: "Inputs",
  badges: ["New", "Form", "Animated"],
  createdAt: "2026-12-13",
  featured: true,
  keywords: [
    "newsletter",
    "subscribe",
    "email form",
    "postcard",
    "paper plane",
    "animation",
  ],
  features: [
    "Inline email validation with subtle horizontal shake feedback on invalid submit",
    "Launches an animated postcard paper plane along a drawn dashed contrail on success",
    "Supports custom async onSubscribe callbacks with loading and error recovery",
    "Single-border card design with full light/dark theme contrast and reduced-motion support",
  ],
  accessibility: [
    "Screen-reader label linked to email input and aria-invalid/role='alert' error announcements",
    "Live status region (role='status', aria-live='polite') announces subscription confirmation",
    "Respects prefers-reduced-motion by disabling flight trajectories and input shake",
  ],
  props: [
    {
      name: "heading",
      type: "string",
      default: '"Stay in the loop"',
      description: "Primary heading text displayed at the top of the card.",
    },
    {
      name: "description",
      type: "string",
      default: '"Weekly updates on new components and releases. No spam."',
      description: "Supporting copy below the heading.",
    },
    {
      name: "placeholder",
      type: "string",
      default: '"Enter your email"',
      description: "Placeholder text inside the email input.",
    },
    {
      name: "buttonLabel",
      type: "string",
      default: '"Subscribe"',
      description: "Submit button label text.",
    },
    {
      name: "footnote",
      type: "string",
      default: '"Unsubscribe anytime. We never share your email."',
      description: "Privacy assurance text rendered below the form.",
    },
    {
      name: "onSubscribe",
      type: "(email: string) => Promise<void> | void",
      description: "Optional sync or async handler invoked with the validated email address.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Additional classes merged onto the card container.",
    },
  ],
  usageCode: `import { PostcardNewsletter } from "@/components/ui/postcard-newsletter";

export function UpdatesSignup() {
  return (
    <PostcardNewsletter
      onSubscribe={async (email) => {
        await fetch("/api/subscribe", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
      }}
    />
  );
}`,
};
