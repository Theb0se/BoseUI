import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PhoneMockupCard } from "@/components/ui/PhoneMockupCard";

describe("PhoneMockupCard", () => {
  it("renders default studio mobile screen and expands Dynamic Island on click", () => {
    render(<PhoneMockupCard />);

    const root = document.querySelector('[data-slot="phone-mockup-card"]');
    expect(root).toHaveAttribute("data-variant", "titanium");
    expect(screen.getByText("BoseUI Kit v2")).toBeInTheDocument();

    const island = screen.getByRole("button", {
      name: "Expand Dynamic Island",
    });
    expect(island).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(island);
    expect(
      screen.getByRole("button", { name: "Collapse Dynamic Island" })
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("renders custom children, cropped visibleRatio, and variant attributes", () => {
    render(
      <PhoneMockupCard
        variant="obsidian"
        visibleRatio={0.65}
        showDynamicIsland={false}
      >
        <div>Custom App View</div>
      </PhoneMockupCard>
    );

    const root = document.querySelector('[data-slot="phone-mockup-card"]');
    expect(root).toHaveAttribute("data-variant", "obsidian");
    expect(root).toHaveAttribute("data-visible-ratio", "0.65");
    expect(screen.getByText("Custom App View")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Dynamic Island/i })
    ).not.toBeInTheDocument();
  });
});
