import type { PulseComponentMeta } from "../../types/component";

export const notchNotificationMeta: PulseComponentMeta = {
  title: "Notch Notification",
  description:
    "Dynamic Island-inspired top-center notification pill that emerges from the viewport notch, morphs smoothly on expansion, and stacks multiple notifications with spring physics.",
  tagline: "Native OS-style pill notifications emerging from the top edge.",
  category: "Overlays",
  badges: ["New", "Dynamic Island", "Spring Physics"],
  createdAt: "2026-12-20",
  featured: true,
  keywords: [
    "notch notification",
    "dynamic island notification",
    "apple dynamic island react",
    "top center pill toast",
    "framer motion notification",
    "stackable notifications",
  ],
  features: [
    "Emerges physically from the top viewport edge with mobile safe-area inset support and spring overshoot.",
    "Fluidly morphs between compact pill and expanded notification panel using Framer Motion layout transitions.",
    "Includes NotchNotificationProvider and useNotchNotification hook for stacked, independently managed notifications.",
    "Pause-on-hover and pause-on-focus auto-dismiss timer with duration={0} for persistent notifications.",
    "Full semantic variant support (default, success, error, warning, info) plus custom icons and action content.",
  ],
  accessibility: [
    "Uses role='alert' and aria-live='assertive' for error notifications, and role='status' with aria-live='polite' otherwise.",
    "Supports keyboard toggle via Enter/Space and collapse/dismiss via Escape.",
    "Includes explicit aria-expanded state and accessible dismiss button labeling.",
    "Respects prefers-reduced-motion by disabling spatial travel and spring overshoot.",
  ],
  props: [
    {
      name: "title",
      type: "string",
      defaultValue: "required",
      required: true,
      description:
        "Notification heading displayed in both compact pill and expanded states.",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "undefined",
      required: false,
      description:
        "Supporting notification copy revealed sequentially when expanded.",
    },
    {
      name: "icon",
      type: "React.ReactNode",
      defaultValue: "undefined",
      required: false,
      description:
        "Custom icon or React element overriding the default variant icon.",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "5000",
      required: false,
      description:
        "Auto-dismiss delay in milliseconds. Set to 0 to keep the notification persistent.",
    },
    {
      name: "position",
      type: '"top-center" | "top-left" | "top-right"',
      defaultValue: '"top-center"',
      required: false,
      description:
        "Horizontal alignment along the top viewport edge.",
    },
    {
      name: "variant",
      type: '"default" | "success" | "error" | "warning" | "info"',
      defaultValue: '"default"',
      required: false,
      description:
        "Semantic notification style controlling default icon and subtle status accent.",
    },
    {
      name: "onClick",
      type: "() => void",
      defaultValue: "undefined",
      required: false,
      description: "Callback invoked when the notification surface is clicked.",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "undefined",
      required: false,
      description: "Callback invoked when the notification dismisses.",
    },
    {
      name: "expandable",
      type: "boolean",
      defaultValue: "true",
      required: false,
      description:
        "Enables or disables click-to-expand morphing when description or children exist.",
    },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "false",
      required: false,
      description: "Initial expansion state when the notification mounts.",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "true",
      required: false,
      description: "Controlled visibility state for standalone usage.",
    },
    {
      name: "dismissible",
      type: "boolean",
      defaultValue: "true",
      required: false,
      description:
        "Controls whether the manual dismiss button and Escape dismissal are enabled.",
    },
    {
      name: "backdropBlur",
      type: "boolean",
      defaultValue: "true",
      required: false,
      description: "Enables frosted backdrop blur on the obsidian pill surface.",
    },
    {
      name: "meta",
      type: "string",
      defaultValue: "undefined",
      required: false,
      description:
        "Optional short label (such as a timestamp) displayed in the expanded header.",
    },
    {
      name: "children",
      type: "React.ReactNode",
      defaultValue: "undefined",
      required: false,
      description:
        "Optional custom content or action buttons rendered inside the expanded panel.",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "undefined",
      required: false,
      description: "Optional Tailwind CSS class overrides.",
    },
    {
      name: "inline",
      type: "boolean",
      defaultValue: "false",
      required: false,
      description:
        "Renders inside normal document flow instead of fixed top viewport positioning.",
    },
  ],
  usageCode: `import {
  NotchNotificationProvider,
  useNotchNotification,
} from "@/components/ui/NotchNotification";

function TriggerDemo() {
  const notch = useNotchNotification();

  return (
    <button
      onClick={() =>
        notch.success("Deployment live", {
          description: "Production build v2.4.1 rolled out in 1.8s.",
          meta: "now",
        })
      }
    >
      Notify
    </button>
  );
}

export function App() {
  return (
    <NotchNotificationProvider position="top-center">
      <TriggerDemo />
    </NotchNotificationProvider>
  );
}`,
};

export default notchNotificationMeta;
