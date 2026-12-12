import React from "react";
import { TOOLS_REGISTRY } from "@/tools-lib/registry";
import { buildBreadcrumbSchema, buildCollectionPageSchema } from "@/lib/schema";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";

export default function ToolsDirectoryPage() {
  const jsonLd = [
    buildCollectionPageSchema({
      name: "Developer Tools",
      description:
        "Free browser-only developer tools including JSON formatter, Base64 encoder, URL parser, UUID v4/v7 generator, regex tester, and JWT decoder.",
      path: "/tools",
      numberOfItems: TOOLS_REGISTRY.length,
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolsDirectoryClient />
    </>
  );
}
