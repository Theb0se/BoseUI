import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { BuyMeAChaiPopup } from "@/components/layout/BuyMeAChaiPopup";
import { SITE_CONFIG } from "@/config/site";

describe("BuyMeAChaiPopup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("stays hidden initially, shows after delay, and links to Buy Me a Coffee", () => {
    render(<BuyMeAChaiPopup initialDelayMs={1500} defaultExpanded />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    const cta = screen.getByRole("link", { name: /buy me a coffee/i });
    expect(cta).toHaveAttribute("href", SITE_CONFIG.author.buyMeAChai);
    expect(cta).toHaveAttribute("target", "_blank");
  });

  it("dismisses permanently for the session when Dismiss is clicked", () => {
    render(<BuyMeAChaiPopup initialDelayMs={500} defaultExpanded />);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole("link", { name: /buy me a coffee/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("link", { name: /buy me a coffee/i })).not.toBeInTheDocument();

    // Does not reappear even after a long wait
    act(() => {
      vi.advanceTimersByTime(300000);
    });
    expect(screen.queryByRole("link", { name: /buy me a coffee/i })).not.toBeInTheDocument();
  });

  it("stays hidden on subsequent mounts once dismissed in the session", () => {
    window.sessionStorage.setItem("boseui-coffee-dismissed", "1");
    render(<BuyMeAChaiPopup initialDelayMs={500} defaultExpanded />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
