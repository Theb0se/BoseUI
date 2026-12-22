import type { PulseComponentMeta } from "../../types/component";

export const DeploymentStatusCardMeta: PulseComponentMeta = {
  title: "Deployment Status Card",
  description: "CI/CD deployment summary card displaying branch, commit SHA, duration, and an animated Build → Preview → Live pipeline.",
  tagline: "Deployment card with animated Build, Preview, and Live pipeline.",
  category: "Cards",
  badges: ["New", "DevTools", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["deployment status card", "cicd pipeline card react", "vercel deploy card"],
  features: ["Animated 3-stage pipeline bars with live state stepper."],
  accessibility: ["Clear semantic states and keyboard focus rings."],
  props: [
    { name: "branch", type: "string", default: '"main"', description: "Git branch name." },
    { name: "sha", type: "string", default: '"a4f9c2d"', description: "Short commit hash." },
    { name: "duration", type: "string", default: '"18.4s"', description: "Build duration label." },
  ],
  usageCode: `import { DeploymentStatusCard } from "@/components/ui/deployment-status-card";\n\nexport function Deploy() {\n  return <DeploymentStatusCard branch="main" sha="a4f9c2d" />;\n}`,
};

export default DeploymentStatusCardMeta;
