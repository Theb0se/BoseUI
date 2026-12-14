import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PostcardNewsletter } from "@/components/ui/PostcardNewsletter";

vi.mock("framer-motion", async (importOriginal) => {
  const actual = await importOriginal<typeof import("framer-motion")>();
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PostcardNewsletter", () => {
  it("renders default copy, email input, and subscribe button", () => {
    render(<PostcardNewsletter />);

    expect(screen.getByText("Stay in the loop")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Weekly updates on new components and releases. No spam."
      )
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /subscribe/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Unsubscribe anytime. We never share your email.")
    ).toBeInTheDocument();
  });

  it("validates empty or invalid emails before invoking onSubscribe", () => {
    const onSubscribe = vi.fn();
    render(<PostcardNewsletter onSubscribe={onSubscribe} />);

    fireEvent.click(screen.getByRole("button", { name: /subscribe/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter your email address."
    );
    expect(onSubscribe).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: /subscribe/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter a valid email address."
    );
    expect(onSubscribe).not.toHaveBeenCalled();
  });

  it("launches confirmation state after successful subscription and allows reset", async () => {
    const onSubscribe = vi.fn().mockResolvedValue(undefined);
    render(<PostcardNewsletter onSubscribe={onSubscribe} />);

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /subscribe/i }));

    expect(onSubscribe).toHaveBeenCalledWith("alex@example.com");
    expect(
      await screen.findByText("Your postcard is on its way")
    ).toBeInTheDocument();
    expect(screen.getByText("alex@example.com")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe another email" })
    );
    expect(
      await screen.findByPlaceholderText("Enter your email")
    ).toBeInTheDocument();
  });
});
