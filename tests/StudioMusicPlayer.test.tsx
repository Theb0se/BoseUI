import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StudioMusicPlayer } from "@/components/ui/StudioMusicPlayer";

describe("StudioMusicPlayer", () => {
  it("renders initial track, switches tracks with next/prev, and toggles play/pause", async () => {
    const onTrackChange = vi.fn();
    render(
      <StudioMusicPlayer
        defaultPlaying={false}
        onTrackChange={onTrackChange}
      />
    );

    expect(screen.getByText("Midnight Horizon")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    expect(await screen.findByText("Velvet Telemetry")).toBeInTheDocument();
    expect(onTrackChange).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByText("Paused")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });

  it("toggles track queue drawer and switches to compact now-playing bar", async () => {
    render(<StudioMusicPlayer defaultPlaying={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Toggle queue" }));
    expect(await screen.findByText("Harbor Static")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Harbor Static"));
    expect(
      await screen.findByText("Soren Lind · Nordic Tape II")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse to compact bar" })
    );
    expect(
      await screen.findByRole("button", { name: "Expand player" })
    ).toBeInTheDocument();
  });
});
