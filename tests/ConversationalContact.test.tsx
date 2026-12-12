import React from "react";
import { describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import {
  ConversationalContact,
  type ConversationalQuestion,
} from "@/components/ui/ConversationalContact";

describe("ConversationalContact", () => {
  it("renders chat mode header, progress indicator, and first question", () => {
    render(
      <ConversationalContact
        title="Let's work together"
        description="Tell us about your project."
        estimatedTime="~1 min"
        showStatus
        statusText="Online"
        questions={[
          {
            id: "name",
            type: "text",
            question: "What's your name?",
            placeholder: "Your full name",
            required: true,
          },
          {
            id: "email",
            type: "email",
            question: "What's your email?",
            required: true,
          },
        ]}
      />
    );

    expect(screen.getByText("Let's work together")).toBeInTheDocument();
    expect(screen.getByText("Tell us about your project.")).toBeInTheDocument();
    expect(screen.getByText("~1 min")).toBeInTheDocument();
    expect(screen.getByText("Online")).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
    expect(screen.getByText("What's your name?")).toBeInTheDocument();
  });

  it("validates required, email, number bounds, and custom async validation", async () => {
    const customValidator = vi.fn(async (val: unknown) => {
      if (val === "blocked@example.com") {
        return "Disposable domain not allowed.";
      }
      return true;
    });

    render(
      <ConversationalContact
        questions={[
          {
            id: "name",
            type: "text",
            question: "Your name?",
            required: true,
          },
          {
            id: "email",
            type: "email",
            question: "Your email?",
            required: true,
            validation: { custom: customValidator },
          },
          {
            id: "seats",
            type: "number",
            question: "Team seats?",
            min: 5,
            max: 50,
            required: true,
          },
        ]}
      />
    );

    // Step 1: Required check
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "This field is required."
      );
    });

    const nameInput = screen.getByLabelText(/Your name\?/i);
    expect(nameInput).toHaveAttribute("aria-invalid", "true");

    fireEvent.change(nameInput, { target: { value: "Rishabh" } });
    fireEvent.keyDown(nameInput, { key: "Enter" });

    // Step 2: Email format + async custom validation
    await waitFor(() => {
      expect(screen.getByText("Your email?")).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/Your email\?/i);
    fireEvent.change(emailInput, { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Please enter a valid email address."
      );
    });

    fireEvent.change(emailInput, { target: { value: "blocked@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Disposable domain not allowed."
      );
    });
    expect(customValidator).toHaveBeenCalledTimes(1);

    fireEvent.change(emailInput, { target: { value: "rishabh@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // Step 3: Number min/max validation
    await waitFor(() => {
      expect(screen.getByText("Team seats?")).toBeInTheDocument();
    });

    const numInput = screen.getByLabelText(/Team seats\?/i);
    fireEvent.change(numInput, { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Value must be at least 5."
      );
    });
  });

  it("supports all 9 question types and submits structured answers", async () => {
    const onSubmit = vi.fn();

    const questions: ConversationalQuestion[] = [
      { id: "name", type: "text", question: "Name?", required: true },
      {
        id: "email",
        type: "email",
        question: "Hi {name}, email?",
        required: true,
      },
      {
        id: "phone",
        type: "phone",
        question: "Phone number?",
        defaultCountryCode: "US",
        required: true,
      },
      {
        id: "service",
        type: "choice",
        question: "Primary service?",
        required: true,
        options: ["Web Development", "Mobile App"],
      },
      {
        id: "extras",
        type: "multiple-choice",
        question: "Any extras?",
        required: true,
        options: ["Design System", "Analytics", "SEO"],
      },
      {
        id: "timeline",
        type: "select",
        question: "Launch timeline?",
        required: true,
        options: ["ASAP", "1-2 months", "Q3"],
      },
      {
        id: "teamSize",
        type: "number",
        question: "Team size?",
        min: 1,
        max: 100,
        required: true,
      },
      {
        id: "notes",
        type: "textarea",
        question: "Project notes?",
        required: true,
      },
      {
        id: "consent",
        type: "consent",
        question: "Consent?",
        consentLabel: "Accept privacy policy",
        required: true,
      },
    ];

    render(
      <ConversationalContact
        questions={questions}
        autoAdvance={false}
        onSubmit={onSubmit}
      />
    );

    // 1. text
    fireEvent.change(screen.getByLabelText(/Name\?/i), {
      target: { value: "Rishabh Bose" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 2. email (checks {name} interpolation)
    await waitFor(() => {
      expect(screen.getByText("Hi Rishabh Bose, email?")).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Hi Rishabh Bose, email\?/i), {
      target: { value: "rishabh@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 3. phone
    await waitFor(() => {
      expect(screen.getByText("Phone number?")).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Phone number\?/i), {
      target: { value: "415 555 0199" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 4. choice (autoAdvance={false})
    await waitFor(() => {
      expect(screen.getByText("Primary service?")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("radio", { name: "Web Development" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 5. multiple-choice
    await waitFor(() => {
      expect(screen.getByText("Any extras?")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: "Design System" }));
    fireEvent.click(screen.getByRole("button", { name: "SEO" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 6. select
    await waitFor(() => {
      expect(screen.getByText("Launch timeline?")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Launch timeline\?/i }));
    fireEvent.click(screen.getByRole("option", { name: "1-2 months" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 7. number
    await waitFor(() => {
      expect(screen.getByText("Team size?")).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Team size\?/i), {
      target: { value: "12" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // 8. textarea (Shift+Enter adds newline without submitting, Enter submits)
    await waitFor(() => {
      expect(screen.getByText("Project notes?")).toBeInTheDocument();
    });
    const textarea = screen.getByLabelText(/Project notes\?/i);
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: true });
    expect(screen.getByText("Project notes?")).toBeInTheDocument();
    fireEvent.change(textarea, {
      target: { value: "Modern SaaS dashboard" },
    });
    fireEvent.keyDown(textarea, { key: "Enter", shiftKey: false });

    // 9. consent
    await waitFor(() => {
      expect(screen.getByText("Consent?")).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Accept privacy policy" })
    );
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    expect(onSubmit).toHaveBeenCalledWith({
      name: "Rishabh Bose",
      email: "rishabh@example.com",
      phone: "+1 415 555 0199",
      service: "Web Development",
      extras: ["Design System", "SEO"],
      timeline: "1-2 months",
      teamSize: 12,
      notes: "Modern SaaS dashboard",
      consent: true,
    });

    expect(screen.getByText("Message received")).toBeInTheDocument();
  });

  it("handles conditional branching, back navigation, and excludes hidden answers on submit", async () => {
    const onSubmit = vi.fn();
    const questions: ConversationalQuestion[] = [
      {
        id: "topic",
        type: "choice",
        question: "What do you need help with?",
        required: true,
        options: ["Technical Support", "Web Development"],
      },
      {
        id: "issue",
        type: "textarea",
        question: "What's your issue?",
        required: true,
        when: { questionId: "topic", operator: "equals", value: "Technical Support" },
      },
      {
        id: "webType",
        type: "text",
        question: "What type of website?",
        required: true,
        when: { questionId: "topic", operator: "equals", value: "Web Development" },
      },
      {
        id: "notes",
        type: "text",
        question: "Optional notes?",
      },
    ];

    render(
      <ConversationalContact
        questions={questions}
        autoAdvance={false}
        onSubmit={onSubmit}
      />
    );

    // Pick Technical Support -> leads to "What's your issue?"
    fireEvent.click(screen.getByRole("radio", { name: "Technical Support" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(screen.getByText("What's your issue?")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/What's your issue\?/i), {
      target: { value: "Login fails on Safari" },
    });

    // Go Back and switch to Web Development
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    await waitFor(() => {
      expect(screen.getByText("What do you need help with?")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("radio", { name: "Web Development" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // Should now show Web Development branch, not Support branch
    await waitFor(() => {
      expect(screen.getByText("What type of website?")).toBeInTheDocument();
    });
    expect(screen.queryByText("What's your issue?")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/What type of website\?/i), {
      target: { value: "SaaS Dashboard" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    // Optional question -> Skip
    await waitFor(() => {
      expect(screen.getByText("Optional notes?")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /skip/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    // Hidden "issue" answer MUST NOT appear in submitted payload
    expect(onSubmit).toHaveBeenCalledWith({
      topic: "Web Development",
      webType: "SaaS Dashboard",
    });
  });

  it("supports Guided Mode, preserves answers on failed submission, and prevents double submission", async () => {
    const deferred: { resolve: (() => void) | null } = { resolve: null };
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network offline"))
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            deferred.resolve = resolve;
          })
      );

    render(
      <ConversationalContact
        mode="guided"
        theme="dark"
        questions={[
          {
            id: "name",
            type: "text",
            question: "Your name?",
            required: true,
          },
          {
            id: "email",
            type: "email",
            question: "Your email?",
            required: true,
          },
        ]}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/Your name\?/i), {
      target: { value: "Alex" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(screen.getByText("Your email?")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Your email\?/i), {
      target: { value: "alex@acme.dev" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    // Error state preserves input & allows retry
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Network offline");
    });
    expect(screen.getByLabelText(/Your email\?/i)).toHaveValue(
      "alex@acme.dev"
    );

    // Retry and click submit rapidly while pending -> only 1 additional call
    const retryBtn = screen.getByRole("button", { name: /retry/i });
    fireEvent.click(retryBtn);
    fireEvent.click(screen.getByRole("button", { name: /sending/i }));

    expect(onSubmit).toHaveBeenCalledTimes(2);
    deferred.resolve?.();

    await waitFor(() => {
      expect(screen.getByText("Message received")).toBeInTheDocument();
    });

    // Reset back to step 1
    fireEvent.click(screen.getByRole("button", { name: /send another message/i }));
    await waitFor(() => {
      expect(screen.getByText("Your name?")).toBeInTheDocument();
    });
  });

  it("supports autoAdvance on single choice and jumping back to edit a previous answer", async () => {
    const onSubmit = vi.fn();
    render(
      <ConversationalContact
        autoAdvance
        questions={[
          {
            id: "service",
            type: "choice",
            question: "Select a service",
            required: true,
            options: ["Design", "Engineering"],
          },
          {
            id: "email",
            type: "email",
            question: "Your email?",
            required: true,
          },
        ]}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole("radio", { name: "Design" }));

    await waitFor(() => {
      expect(screen.getByText("Your email?")).toBeInTheDocument();
    });

    // Edit previous answer via message edit button
    fireEvent.click(
      screen.getByRole("button", { name: "Edit answer for Select a service" })
    );

    await waitFor(() => {
      expect(screen.getByRole("radio", { name: "Design" })).toHaveAttribute(
        "aria-checked",
        "true"
      );
    });

    fireEvent.click(screen.getByRole("radio", { name: "Engineering" }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Your email\?/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Your email\?/i), {
      target: { value: "team@boseui.site" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        service: "Engineering",
        email: "team@boseui.site",
      });
    });
  });

  it("renders popup layout with floating launcher, expands to fullscreen, and closes on Escape", async () => {
    render(
      <ConversationalContact
        layout="popup"
        contained
        triggerLabel="Chat with us"
        questions={[
          { id: "name", type: "text", question: "What is your name?", required: true },
        ]}
      />
    );

    const launcher = screen.getByRole("button", { name: "Chat with us" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(launcher);
    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    // Expand popup to fullscreen
    fireEvent.click(screen.getByRole("button", { name: "Expand to full screen" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");

    // Escape closes dialog
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("renders fullscreen overlay and fullscreen page layouts cleanly with focus-visible:outline-none inputs", async () => {
    const { unmount } = render(
      <ConversationalContact
        layout="fullscreen"
        fullscreenDisplay="overlay"
        triggerLabel="Launch Fullscreen"
        questions={[
          { id: "name", type: "text", question: "Your full name?", required: true },
        ]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Launch Fullscreen" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");

    const input = screen.getByLabelText(/Your full name\?/i);
    expect(input.className).toContain("focus-visible:outline-none");

    fireEvent.click(screen.getByRole("button", { name: "Close contact form" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    unmount();

    // Direct page fullscreen layout
    render(
      <ConversationalContact
        layout="fullscreen"
        fullscreenDisplay="page"
        questions={[
          { id: "email", type: "email", question: "Work email?", required: true },
        ]}
      />
    );
    expect(screen.getByText("Work email?")).toBeInTheDocument();
  });
});
