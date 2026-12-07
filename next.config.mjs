/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
    ];
  },
};

export default nextConfig;
