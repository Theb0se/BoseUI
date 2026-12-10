import React from "react";
import type { Metadata } from "next";
import { Sidebar } from "@/components/layout/Sidebar";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Hooks — Zero-Dependency React & TypeScript Hooks",
  description:
    "Browse copy-paste, SSR-safe React hooks built with strict TypeScript and zero external dependencies.",
  path: "/hooks",
  keywords: [
    "zero dependency react hooks",
    "typescript react hooks library",
    "ssr safe react hooks",
    "copy paste react hooks",
    "custom react hooks typescript",
    "react state utility hooks",
    "shadcn hooks registry",
  ],
});

export default function HooksLayout({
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
