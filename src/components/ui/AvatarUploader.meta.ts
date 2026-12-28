import type { PulseComponentMeta } from "../../types/component";

export const AvatarUploaderMeta: PulseComponentMeta = {
  title: "Avatar Uploader",
  description:
    "Click-or-drop profile avatar picker with smooth preview crossfade, replace/remove actions, and neutral inset image outline.",
  tagline: "Click-or-drop avatar uploader with smooth preview transitions.",
  category: "Inputs",
  badges: ["New", "Inputs", "Framer Motion", "A11y Ready"],
  createdAt: "2026-12-22",
  featured: false,
  keywords: ["avatar uploader react", "profile photo upload tailwind", "dropzone avatar"],
  features: [
    "Supports click-to-browse and drag-and-drop image previews.",
    "Crossfades cleanly between initials fallback and uploaded image.",
    "Uses 1px inset pure black/white outline on the preview image.",
  ],
  accessibility: [
    "Clear aria-label on upload and remove buttons with visible focus rings.",
    "Respects prefers-reduced-motion.",
  ],
  props: [
    { name: "initials", type: "string", default: '"RB"', description: "Fallback initials when no image is selected." },
    { name: "onFileChange", type: "(file: File | null) => void", description: "Called with the chosen File or null on removal." },
  ],
  usageCode: `import { AvatarUploader } from "@/components/ui/avatar-uploader";

export function ProfileSettings() {
  return <AvatarUploader initials="RB" onFileChange={(file) => console.log(file)} />;
}`,
};

export default AvatarUploaderMeta;
