import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LaptopMockupCard } from "@/components/ui/LaptopMockupCard";

describe("LaptopMockupCard", () => {
  it("renders default studio desktop screen and switches Preview/CLI tabs", () => {
    render(<LaptopMockupCard />);

    const root = document.querySelector('[data-slot="laptop-mockup-card"]');
    expect(root).toHaveAttribute("data-variant", "gray");
    expect(screen.getByText("BoseUI Studio")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "CLI" }));
    expect(screen.getByText("npx shadcn@latest add")).toBeInTheDocument();
  });

  it("renders custom children and applies chosen variant finish", () => {
    render(
      <LaptopMockupCard variant="midnight">
        <div>Custom Desktop Dashboard</div>
      </LaptopMockupCard>
    );

    const root = document.querySelector('[data-slot="laptop-mockup-card"]');
    expect(root).toHaveAttribute("data-variant", "midnight");
    expect(screen.getByText("Custom Desktop Dashboard")).toBeInTheDocument();
  });
});
