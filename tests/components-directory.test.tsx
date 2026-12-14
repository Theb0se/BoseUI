import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ComponentsDirectoryPage from "@/app/components/page";
import { MorphingChevronArrow } from "@/components/directory/MorphingChevronArrow";

vi.mock("posthog-js", () => ({
  default: {
    capture: vi.fn(),
  },
}));

describe("MorphingChevronArrow", () => {
  it("renders chevron head and arrow shaft paths", () => {
    const { container, rerender } = render(
      <MorphingChevronArrow active={false} />
    );
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");

    const paths = container.querySelectorAll("path");
    expect(paths).toHaveLength(2);

    rerender(<MorphingChevronArrow active={true} />);
    expect(container.querySelectorAll("path")).toHaveLength(2);
  });
});

describe("ComponentsDirectoryPage", () => {
  it("renders the animated list view without a view mode selector", () => {
    render(<ComponentsDirectoryPage />);

    expect(
      screen.queryByRole("group", { name: "View mode" })
    ).not.toBeInTheDocument();

    expect(screen.getByText("Magnetic Button")).toBeInTheDocument();
    const link = screen.getByRole("link", {
      name: "View Magnetic Button component",
    });
    expect(link).toHaveAttribute("href", "/components/magnetic-button");
  }, 15000);

  it("activates hover state on list item mouse enter and clears on list leave", () => {
    const { container } = render(<ComponentsDirectoryPage />);

    const link = screen.getByRole("link", {
      name: "View Magnetic Button component",
    });
    const row = link.closest("li");
    expect(row).not.toBeNull();

    fireEvent.mouseEnter(row!);
    const svg = row!.querySelector("svg.text-rose-500");
    expect(svg).toBeInTheDocument();

    const list = row!.closest("ul");
    fireEvent.mouseLeave(list!);
    expect(row!.querySelector("svg.text-rose-500")).not.toBeInTheDocument();
    expect(container).toBeTruthy();
  }, 15000);

  it("filters components by search query", () => {
    render(<ComponentsDirectoryPage />);

    const searchInput = screen.getByLabelText("Search components");
    fireEvent.change(searchInput, { target: { value: "magnetic" } });
    expect(screen.getByText("Magnetic Button")).toBeInTheDocument();
  }, 15000);
});
