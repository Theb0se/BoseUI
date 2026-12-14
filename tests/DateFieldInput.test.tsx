import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DateFieldInput } from "@/components/ui/DateFieldInput";

describe("DateFieldInput", () => {
  it("renders label, placeholder, and hint, and opens calendar on click", () => {
    render(<DateFieldInput label="Start date" hint="Pick a day" />);

    expect(screen.getByText("Start date")).toBeInTheDocument();
    expect(screen.getByText("Pick a day")).toBeInTheDocument();

    const trigger = screen.getByRole("button", {
      name: "Open calendar: Start date",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("dialog", { name: "Start date calendar" })
    ).toBeInTheDocument();
  });

  it("respects min/max bounds, updates ISO value on day pick, and supports Clear", () => {
    const onValueChange = vi.fn();
    render(
      <DateFieldInput
        label="Event date"
        defaultValue="2026-06-15"
        min="2026-06-10"
        max="2026-06-20"
        onValueChange={onValueChange}
      />
    );

    const trigger = screen.getByRole("button", {
      name: "Open calendar: Event date",
    });
    fireEvent.click(trigger);

    const outOfRange = screen.getByRole("button", {
      name: /June 5, 2026/i,
    });
    expect(outOfRange).toBeDisabled();

    const inRange = screen.getByRole("button", {
      name: /June 18, 2026/i,
    });
    expect(inRange).not.toBeDisabled();
    fireEvent.click(inRange);

    expect(onValueChange).toHaveBeenCalledWith("2026-06-18");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("renders error state with alert message", () => {
    render(
      <DateFieldInput
        label="Deadline"
        error
        errorMessage="Deadline is required."
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Deadline is required."
    );
  });
});
