import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  AIImageSpark,
  AIImageSparkDemo,
  averageCells,
  createSparkField,
  FLICKER_DURATION_SEC,
  mulberry32,
} from "@/components/ui/AIImageSpark";

describe("AIImageSpark headless engine", () => {
  it("mulberry32 produces deterministic sequences for the same seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = Array.from({ length: 8 }, () => a());
    const seqB = Array.from({ length: 8 }, () => b());
    expect(seqA).toEqual(seqB);
  });

  it("averageCells samples RGB per cell with object-fit: cover math", () => {
    const srcW = 4;
    const srcH = 2;
    const data = new Uint8ClampedArray(srcW * srcH * 4);
    for (let y = 0; y < srcH; y++) {
      for (let x = 0; x < srcW; x++) {
        const p = (y * srcW + x) * 4;
        if (x < 2) {
          data[p] = 220;
          data[p + 1] = 20;
          data[p + 2] = 20;
        } else {
          data[p] = 20;
          data[p + 1] = 40;
          data[p + 2] = 220;
        }
        data[p + 3] = 255;
      }
    }

    const rgb = averageCells({ data, width: srcW, height: srcH }, 20, 10, 5);
    expect(rgb.length).toBe(24);
    expect(rgb[0]).toBeGreaterThan(rgb[2]);
    expect(rgb[3 * 3 + 2]).toBeGreaterThan(rgb[3 * 3]);
  });

  it("createSparkField locks all cells solid with no holes after flicker completes", () => {
    const W = 20;
    const H = 20;
    const cell = 5;
    const field = createSparkField({
      width: W,
      height: H,
      cellSize: cell,
      seed: 123,
    });

    expect(field.cols).toBe(4);
    expect(field.rows).toBe(4);
    expect(field.count).toBe(16);

    const targets = new Uint8Array(field.count * 3);
    for (let i = 0; i < field.count; i++) {
      targets[i * 3] = 120;
      targets[i * 3 + 1] = 180;
      targets[i * 3 + 2] = 240;
    }

    field.setTargets(targets, "center");
    const buf = new Uint32Array(W * H);

    field.draw(buf, 1.0, 1.0);
    field.draw(buf, 1.0 + FLICKER_DURATION_SEC + 0.05, 1.0);

    let nonZero = 0;
    for (let i = 0; i < buf.length; i++) {
      if (buf[i] !== 0) nonZero++;
    }
    expect(nonZero).toBe(W * H);
  });

  it("stepIdle advances without throwing and draw renders idle dots", () => {
    const W = 30;
    const H = 30;
    const field = createSparkField({
      width: W,
      height: H,
      cellSize: 5,
      seed: 99,
      twinkle: 1,
    });
    const buf = new Uint32Array(W * H);
    field.stepIdle(0.016, 0.5);
    field.draw(buf, 0.5, 0);

    let lit = 0;
    for (let i = 0; i < buf.length; i++) {
      if (buf[i] !== 0) lit++;
    }
    expect(lit).toBeGreaterThan(0);
  });
});

describe("AIImageSpark component", () => {
  it("renders waiting state with Generating pill and accessibility attributes", () => {
    render(
      <AIImageSpark
        src={null}
        alt="Generated mountain landscape"
        generating
        prompt="alpine mist at dawn"
      />
    );

    const figure = screen.getByRole("figure");
    expect(figure).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Generating")).toBeInTheDocument();
    expect(screen.getByText("alpine mist at dawn")).toBeInTheDocument();
    expect(screen.getByText("Generating image")).toBeInTheDocument();
  });

  it("renders AIImageSparkDemo with regenerate button and controls", () => {
    render(<AIImageSparkDemo />);
    expect(
      screen.getByRole("button", { name: "Regenerate image" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Replay" })).toBeInTheDocument();
  });
});
