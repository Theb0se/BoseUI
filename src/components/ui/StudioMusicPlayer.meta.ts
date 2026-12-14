import type { PulseComponentMeta } from "../../types/component";

export const meta: PulseComponentMeta = {
  title: "Studio Music Player",
  description:
    "Animated audio widget uniting full cover deck, expandable track queue, scrubbable live progress timer, equalizer bars, and a collapsible now-playing mini bar.",
  tagline: "Animated music widget with vinyl disc, queue drawer, and compact bar mode.",
  category: "Widgets",
  badges: ["Widget", "Audio", "Animated"],
  createdAt: "2026-12-14",
  featured: true,
  keywords: [
    "music player",
    "playlist",
    "now playing",
    "audio widget",
    "music widget",
    "widget",
  ],
  features: [
    "Morphs smoothly between full deck player and compact now-playing bar",
    "Live ticking elapsed timer, interactive seek scrubbing, and automatic track advance",
    "Expandable track queue drawer with animated active equalizer bars",
    "Spinning vinyl disc indicator with full light/dark theme contrast and reduced-motion safety",
  ],
  accessibility: [
    "Accessible range scrubber (aria-label='Seek track position') and track buttons",
    "Clear Play/Pause, Previous track, Next track, Queue, and Collapse/Expand labels",
    "Respects prefers-reduced-motion across disc spin, equalizer bars, and drawer transitions",
  ],
  props: [
    {
      name: "tracks",
      type: "readonly MusicTrack[]",
      description: "Array of tracks rendered inside the player and queue list.",
    },
    {
      name: "initialTrackIndex",
      type: "number",
      default: "0",
      description: "Initial active track index on mount.",
    },
    {
      name: "defaultPlaying",
      type: "boolean",
      default: "true",
      description: "Starts playback automatically when true.",
    },
    {
      name: "defaultCompact",
      type: "boolean",
      default: "false",
      description: "Starts in compact now-playing dock bar mode.",
    },
    {
      name: "defaultQueueOpen",
      type: "boolean",
      default: "false",
      description: "Opens the track queue drawer initially.",
    },
    {
      name: "onTrackChange",
      type: "(track: MusicTrack, index: number) => void",
      description: "Callback invoked when switching to another track.",
    },
  ],
  usageCode: `import { StudioMusicPlayer } from "@/components/ui/studio-music-player";

export function AudioWidget() {
  return <StudioMusicPlayer defaultQueueOpen />;
}`,
};
