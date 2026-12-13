import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BookingSlotCalendar } from "@/components/ui/BookingSlotCalendar";

function getTodayButton() {
  const today = new Date();
  const label = today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return screen.getByRole("button", { name: label });
}

function getOffsetDayButton(offsetDays: number) {
  const target = new Date();
  target.setDate(target.getDate() + offsetDays);
  const label = target.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return screen.queryByRole("button", { name: label });
}

describe("BookingSlotCalendar", () => {
  it("renders with no pre-selected date and hides time slots initially", () => {
    render(
      <BookingSlotCalendar
        slots={["9:00 AM", "10:00 AM"]}
        defaultSelectedSlot="9:00 AM"
      />
    );

    const todayBtn = getTodayButton();
    expect(todayBtn).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: "9:00 AM" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "10:00 AM" })).not.toBeInTheDocument();
  });

  it("reveals dynamic slots after selecting a date and resets slot when switching dates", async () => {
    const onBook = vi.fn();
    const getSlotsForDate = vi.fn((date: Date) => {
      const today = new Date();
      if (date.getDate() === today.getDate()) {
        return ["9:00 AM", { label: "10:30 AM", available: false }];
      }
      return ["2:00 PM", "4:00 PM"];
    });

    render(
      <BookingSlotCalendar
        getSlotsForDate={getSlotsForDate}
        onBook={onBook}
      />
    );

    const todayBtn = getTodayButton();
    fireEvent.click(todayBtn);
    expect(todayBtn).toHaveAttribute("aria-pressed", "true");

    const nineAm = await screen.findByRole("button", { name: "9:00 AM" });
    const blocked = screen.getByRole("button", { name: "10:30 AM" });
    expect(blocked).toBeDisabled();

    fireEvent.click(nineAm);
    expect(nineAm).toHaveAttribute("aria-pressed", "true");
    expect(onBook).toHaveBeenCalledTimes(1);
    expect(onBook.mock.calls[0][1]).toBe("9:00 AM");

    // Pick another enabled day (tomorrow or next week if today is Saturday)
    let otherBtn = getOffsetDayButton(1);
    if (!otherBtn) {
      fireEvent.click(screen.getByRole("button", { name: "Next week" }));
      otherBtn = getOffsetDayButton(1);
    }
    expect(otherBtn).not.toBeNull();
    fireEvent.click(otherBtn!);

    const twoPm = await screen.findByRole("button", { name: "2:00 PM" });
    expect(twoPm).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: "9:00 AM" })).not.toBeInTheDocument();
  });

  it("renders the empty state when selected date has no slots", async () => {
    render(<BookingSlotCalendar getSlotsForDate={() => []} />);

    fireEvent.click(getTodayButton());
    expect(
      await screen.findByText("No open slots for this date")
    ).toBeInTheDocument();
  });
});
