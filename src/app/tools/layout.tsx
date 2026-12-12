import React from "react";
import type { Metadata } from "next";
import { Sidebar } from "@/components/layout/Sidebar";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Developer Tools — Free Browser-Only Utilities",
  description:
    "Free client-side developer tools for JSON, Base64, URLs, UUID v4/v7, timestamps, hashes, regex, colors, and JWT decoding. Runs 100% in your browser.",
  path: "/tools",
  keywords: [
    "developer tools online",
    "client side developer utilities",
    "json formatter browser",
    "base64 encoder decoder",
    "regex tester online",
    "uuid v7 generator",
    "jwt decoder browser",
  ],
});

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
