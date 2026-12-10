import React from "react";
import type { Metadata } from "next";
import { Sidebar } from "@/components/layout/Sidebar";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Components — React, Tailwind CSS & Framer Motion",
  description:
    "Browse open-source React components built with Framer Motion, Tailwind CSS, and TypeScript. Install with one CLI command or copy the code.",
  path: "/components",
  keywords: [
    "shadcn animated components",
    "copy paste react animated components",
    "framer motion tailwind components",
    "tailwind css animation library react",
    "react micro-interactions library",
    "react landing page animation components",
    "saas website ui components react",
    "portfolio animation components react",
    "hero section animations react",
    "ai ui components react animated",
    "react text animation component",
    "react animated backgrounds",
    "react bento grid animated",
    "react 3d tilt card component",
    "react cursor follower magnetic button",
  ],
});

export default function ComponentsLayout({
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
