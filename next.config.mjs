// Proxy PostHog to the region in NEXT_PUBLIC_POSTHOG_HOST: us.i.posthog.com or eu.i.posthog.com
const posthogApiHost = new URL(
  process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
).hostname;
const posthogAssetHost = posthogApiHost.replace(
  ".i.posthog.com",
  "-assets.i.posthog.com",
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
  onDemandEntries: {
    maxInactiveAge: 1000 * 60 * 60,
    pagesBufferLength: 100,
  },
  async headers() {
    return [
      {
        source: "/r/:path*.json",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
      {
        source: "/registry.json",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
      {
        source: "/llms.txt",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/llms-full.txt",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/pricing.md",
        headers: [
          { key: "Content-Type", value: "text/markdown; charset=utf-8" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/api/md/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              '<https://boseui.site/llms.txt>; rel="describedby"; type="text/plain", <https://boseui.site/llms-full.txt>; rel="alternate"; type="text/plain"',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/r/registry.json",
        destination: "/registry.json",
      },
      {
        source: "/components/:slug.md",
        destination: "/api/md/components/:slug",
      },
      {
        source: "/hooks/:slug.md",
        destination: "/api/md/hooks/:slug",
      },
      {
        source: "/ingest/static/:path*",
        destination: `https://${posthogAssetHost}/static/:path*`,
      },
      {
        source: "/ingest/array/:path*",
        destination: `https://${posthogAssetHost}/array/:path*`,
      },
      {
        source: "/ingest/:path*",
        destination: `https://${posthogApiHost}/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/component",
        destination: "/components",
        permanent: true,
      },
      {
        source: "/component/:slug",
        destination: "/components/:slug",
        permanent: true,
      },
      // Merged components → canonical replacement
      { source: "/components/kinetic-rolling-counter", destination: "/components/rolling-number-ticker", permanent: true },
      { source: "/components/neural-voice-orb", destination: "/components/ai-voice-orb", permanent: true },
      { source: "/components/kinetic-swipe-button", destination: "/components/elastic-swipe-slider", permanent: true },
      { source: "/components/before-after-curtain", destination: "/components/comparison-loupe-gallery", permanent: true },
      { source: "/components/elastic-tag-input", destination: "/components/multi-select-tag-input", permanent: true },
      { source: "/components/postcard-newsletter", destination: "/components/cta-banner", permanent: true },
      { source: "/components/glide-dock", destination: "/components/elastic-dock", permanent: true },
      { source: "/components/liquid-pill-tabs", destination: "/components/animated-tabs", permanent: true },
      { source: "/components/magnetic-popover-menu", destination: "/components/popover-card", permanent: true },
      // Removed novelty/hardware components → /components
      ...[
        "black-hole",
        "isometric-city",
        "matrix-rain",
        "solar-flare",
        "thunderstorm",
        "warp-speed",
        "crt-monitor-frame",
        "chromatic-aberration-glitch-text",
        "elastic-wave-text",
        "magnetic-scatter-text",
        "airspace-flight-tile",
        "azimuth-compass",
        "circadian-sleep-gauge",
        "day-schedule-tile",
        "field-mic-module",
        "heritage-calibre-dial",
        "lumen-beam-control",
        "micro-mobility-pod",
        "minimal-horology-dial",
        "network-signal-tile",
        "power-cell-module",
        "pulse-telemetry-tile",
        "quiet-mode-switch",
        "split-chronograph",
        "studio-tape-deck",
        "transit-dispatch-tile",
        "wireless-link-module",
        "world-time-dial",
      ].map((slug) => ({
        source: `/components/${slug}`,
        destination: "/components",
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
