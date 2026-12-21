import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { Sparkles } from "lucide-react";
import {
  NotchNotification,
  NotchNotificationProvider,
  useNotchNotification,
} from "@/components/ui/NotchNotification";

describe("NotchNotification", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders portaled fixed flush to top-center above everything like a connected notch", () => {
    render(
      <NotchNotification
        title="Connected"
        description="Workspace sync is active."
      />
    );

    const pill = screen.getByRole("status");
    const wrapper = pill.parentElement as HTMLElement;
    expect(wrapper.parentElement).toBe(document.body);
    expect(wrapper.className).toContain("fixed");
    expect(wrapper.className).toContain("top-0");
    expect(wrapper.className).toContain("inset-x-0");
    expect(wrapper.className).toContain("z-[2147483647]");
    expect(wrapper.style.zIndex).toBe("2147483647");
    expect(wrapper.style.paddingTop).toBe("0px");
    expect(wrapper.className).not.toContain("bottom-0");
    expect(pill.className).toContain("rounded-t-none");
    expect(pill.className).toContain("rounded-b-[20px]");

    fireEvent.click(pill);
    expect(pill.className).toContain("rounded-b-[26px]");
  });

  it("uses assertive alert role for error variant and polite status otherwise", () => {
    const { rerender } = render(
      <NotchNotification title="Failed" variant="error" description="Oops" />
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("aria-live", "assertive");

    rerender(
      <NotchNotification title="Saved" variant="success" description="Done" />
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
  });

  it("expands and collapses on click and keyboard interaction", () => {
    render(
      <NotchNotification
        title="Deployment live"
        description="Version 2.4.1 rolled out globally."
        duration={0}
      />
    );

    const pill = screen.getByRole("status");
    expect(pill).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText("Version 2.4.1 rolled out globally.")
    ).not.toBeInTheDocument();

    fireEvent.click(pill);
    expect(pill).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText("Version 2.4.1 rolled out globally.")
    ).toBeInTheDocument();

    fireEvent.keyDown(pill, { key: "Escape" });
    expect(pill).toHaveAttribute("aria-expanded", "false");

    fireEvent.keyDown(pill, { key: "Enter" });
    expect(pill).toHaveAttribute("aria-expanded", "true");
  });

  it("renders custom icon and custom expanded children", () => {
    render(
      <NotchNotification
        title="Custom Alert"
        description="Details inside"
        icon={<Sparkles data-testid="custom-icon" />}
        defaultExpanded
        duration={0}
      >
        <button type="button">View Logs</button>
      </NotchNotification>
    );

    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View Logs" })).toBeInTheDocument();
  });

  it("calls onDismiss on manual close button click", () => {
    const onDismiss = vi.fn();
    render(
      <NotchNotification
        title="Manual close"
        description="Click the X button."
        defaultExpanded
        duration={0}
        onDismiss={onDismiss}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("auto-dismisses after duration and stays persistent when duration={0}", () => {
    const onDismissAuto = vi.fn();
    const onDismissPersist = vi.fn();

    render(
      <>
        <NotchNotification
          title="Auto"
          duration={2000}
          onDismiss={onDismissAuto}
        />
        <NotchNotification
          title="Persistent"
          duration={0}
          onDismiss={onDismissPersist}
        />
      </>
    );

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(onDismissAuto).toHaveBeenCalledTimes(1);
    expect(onDismissPersist).not.toHaveBeenCalled();
  });
});

function ManagerHarness() {
  const notch = useNotchNotification();
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          notch.success("First alert", {
            description: "First details",
            duration: 0,
          })
        }
      >
        Push First
      </button>
      <button
        type="button"
        onClick={() =>
          notch.warning("Second alert", {
            description: "Second details",
            duration: 0,
          })
        }
      >
        Push Second
      </button>
      <button type="button" onClick={notch.dismissAll}>
        Clear All
      </button>
      <span data-testid="count">{notch.notifications.length}</span>
    </div>
  );
}

describe("NotchNotificationProvider", () => {
  it("stacks multiple notifications and maintains independent expansion state", () => {
    render(
      <NotchNotificationProvider>
        <ManagerHarness />
      </NotchNotificationProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Push First" }));
    fireEvent.click(screen.getByRole("button", { name: "Push Second" }));

    expect(screen.getByTestId("count")).toHaveTextContent("2");
    expect(screen.getByText("First alert")).toBeInTheDocument();
    expect(screen.getByText("Second alert")).toBeInTheDocument();

    const statuses = screen.getAllByRole("status");
    fireEvent.click(statuses[0]);

    expect(statuses[0]).toHaveAttribute("aria-expanded", "true");
    expect(statuses[1]).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(screen.getByRole("button", { name: "Clear All" }));
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });
});
