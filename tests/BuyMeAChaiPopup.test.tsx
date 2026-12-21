import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { BuyMeAChaiPopup } from "@/components/layout/BuyMeAChaiPopup";
import { SITE_CONFIG } from "@/config/site";

describe("BuyMeAChaiPopup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("opens on first load and links to Buy Me a Coffee", () => {
    render(
      <BuyMeAChaiPopup initialDelayMs={1500} minDelayMs={5000} maxDelayMs={5000} />
    );

    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    const cta = screen.getByRole("link", { name: /buy me a coffee/i });
    expect(cta).toHaveAttribute("href", SITE_CONFIG.author.buyMeAChai);
    expect(cta).toHaveAttribute("target", "_blank");
  });

  it("dismisses on Later click and reappears randomly after the configured interval", () => {
    render(
      <BuyMeAChaiPopup initialDelayMs={500} minDelayMs={3000} maxDelayMs={3000} />
    );

    // First load popup
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole("link", { name: /buy me a coffee/i })).toBeInTheDocument();

    // Dismiss
    fireEvent.click(screen.getByRole("button", { name: "Later" }));
    expect(screen.queryByRole("link", { name: /buy me a coffee/i })).not.toBeInTheDocument();

    // Before interval completes, still hidden
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByRole("link", { name: /buy me a coffee/i })).not.toBeInTheDocument();

    // After interval completes, reappears
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole("link", { name: /buy me a coffee/i })).toBeInTheDocument();
  });
});
