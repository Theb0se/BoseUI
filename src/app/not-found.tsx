import React from "react";
import { NotFoundPage } from "@/components/ui/NotFoundPage";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[72vh] max-w-[1140px] items-center justify-center px-4 py-12 sm:px-6">
      <NotFoundPage
        title="Page not found"
        description="The link might be outdated, or the route may have moved."
        primaryLabel="Back home"
        primaryHref="/"
        secondaryLabel="Browse components"
        secondaryHref="/components"
      />
    </div>
  );
}
