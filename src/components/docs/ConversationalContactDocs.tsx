"use client";

import React, { useState } from "react";
import {
  Building2,
  Code2,
  Eye,
  Headphones,
  Layers,
  Maximize2,
  MessageSquare,
  Moon,
  PanelBottomClose,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  ConversationalContact,
  type ConversationalAnswers,
  type ConversationalLayout,
  type ConversationalMode,
  type ConversationalQuestion,
  type ConversationalTheme,
} from "@/components/ui/ConversationalContact";
import { CodeViewer } from "@/components/docs/CodeViewer";
import { cn } from "@/lib/utils";

/* ========================================================================== */
/* 1. LIVE PLAYGROUND STAGE (Used in ComponentPreviewStage)                   */
/* ========================================================================== */

const LIVE_DEMO_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "name",
    type: "text",
    question: "Hey! Welcome. Let's start with your name.",
    placeholder: "Rishabh Bose",
    required: true,
    validation: { minLength: 2, message: "Please enter at least 2 characters." },
  },
  {
    id: "email",
    type: "email",
    question: "Nice to meet you, {name}! What's your email address?",
    placeholder: "rishabh@example.com",
    required: true,
  },
  {
    id: "topic",
    type: "choice",
    question: "What can we help you build?",
    description: "Your choice tailors the remaining questions.",
    required: true,
    options: [
      {
        value: "web",
        label: "Web Application",
        description: "Marketing site, SaaS app, or design system",
      },
      {
        value: "mobile",
        label: "Mobile App",
        description: "iOS & Android native or cross-platform",
      },
      {
        value: "support",
        label: "Technical Support",
        description: "Troubleshooting, billing, or account help",
      },
      {
        value: "general",
        label: "General Inquiry",
        description: "Partnerships, press, or anything else",
      },
    ],
  },
  {
    id: "webType",
    type: "select",
    question: "What type of web application are you planning?",
    placeholder: "Choose a project type...",
    required: true,
    when: { questionId: "topic", operator: "equals", value: "web" },
    options: [
      { value: "saas-dashboard", label: "SaaS Dashboard & Analytics" },
      { value: "marketing-site", label: "Product Marketing Website" },
      { value: "ecommerce", label: "Headless E-Commerce Store" },
      { value: "design-system", label: "Component Library / Design System" },
      { value: "internal-tool", label: "Internal Operations Tool" },
    ],
  },
  {
    id: "supportIssue",
    type: "textarea",
    question: "What's the issue you're running into, {name}?",
    placeholder: "Include error messages or steps to reproduce...",
    required: true,
    when: { questionId: "topic", operator: "equals", value: "support" },
  },
  {
    id: "capabilities",
    type: "multiple-choice",
    question: "Which capabilities do you need?",
    description: "Select all that apply, or skip if you're still deciding.",
    when: { questionId: "topic", operator: "notEquals", value: "support" },
    options: [
      { value: "ui-ux", label: "UI/UX Design" },
      { value: "frontend", label: "React & Motion" },
      { value: "backend", label: "API & Database" },
      { value: "a11y", label: "Accessibility Audit" },
    ],
  },
  {
    id: "teamSize",
    type: "number",
    question: "Roughly how many people are on your team?",
    placeholder: "e.g. 12",
    min: 1,
    max: 10000,
  },
  {
    id: "phone",
    type: "phone",
    question: "Optional phone number if you'd prefer a quick call.",
    defaultCountryCode: "US",
  },
  {
    id: "details",
    type: "textarea",
    question: "Anything else we should know before we reply?",
    placeholder: "Timeline, links, or specific goals...",
    rows: 3,
  },
  {
    id: "consent",
    type: "consent",
    question: "One last step — confirm we can follow up by email.",
    consentLabel: "I agree to receive a response regarding this inquiry.",
    required: true,
  },
];

export function ConversationalContactPreviewStage({
  className,
}: {
  className?: string;
}) {
  const [layout, setLayout] = useState<ConversationalLayout>("inline");
  const [mode, setMode] = useState<ConversationalMode>("chat");
  const [theme, setTheme] = useState<ConversationalTheme>("system");
  const [showProgress, setShowProgress] = useState(true);
  const [showTimestamp, setShowTimestamp] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(true);
  const [lastSubmission, setLastSubmission] =
    useState<ConversationalAnswers | null>(null);

  const handleLayoutChange = (nextLayout: ConversationalLayout) => {
    setLayout(nextLayout);
    if (nextLayout === "popup") {
      setOverlayOpen(true);
    } else if (nextLayout === "fullscreen") {
      setOverlayOpen(false);
    }
  };

  return (
    <div
      className={cn(
        "flex w-full max-w-3xl flex-col items-center gap-4 p-0 sm:p-4",
        className
      )}
    >
      {/* Interactive Stage Controls */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2.5 rounded-xl border border-neutral-200/80 bg-neutral-50/80 px-3 py-2.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Layout Switcher: Normal (Inline) | Chat Popup | Full Screen */}
          <div
            role="group"
            aria-label="Container layout"
            className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-neutral-950"
          >
            {(
              [
                { id: "inline", label: "Normal" },
                { id: "popup", label: "Chat Popup" },
                { id: "fullscreen", label: "Full Screen" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLayoutChange(item.id)}
                className={cn(
                  "min-h-[32px] cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors",
                  layout === item.id
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Question presentation mode"
            className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-neutral-950"
          >
            {(["chat", "guided"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "min-h-[32px] cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] capitalize transition-colors",
                  mode === m
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {m}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Color theme"
            className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-neutral-950"
          >
            {(["system", "light", "dark"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={cn(
                  "min-h-[32px] cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] capitalize transition-colors",
                  theme === t
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-600 dark:text-neutral-400">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showProgress}
              onChange={(e) => setShowProgress(e.target.checked)}
              className="rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-white"
            />
            <span>Progress</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-white"
            />
            <span>Auto-advance</span>
          </label>
          {mode === "chat" && (
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={showTimestamp}
                onChange={(e) => setShowTimestamp(e.target.checked)}
                className="rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-white"
              />
              <span>Timestamps</span>
            </label>
          )}
        </div>
      </div>

      {/* Live Component Canvas */}
      {layout === "inline" ? (
        <div className="w-full max-w-xl">
          <ConversationalContact
            title="Let's talk about your project"
            description="We'll ask you a few quick questions to understand your requirements."
            layout="inline"
            mode={mode}
            theme={theme}
            showProgress={showProgress}
            allowBack
            autoAdvance={autoAdvance}
            showTimestamp={showTimestamp}
            showStatus
            statusText="Online"
            estimatedTime="~1 min"
            questions={LIVE_DEMO_QUESTIONS}
            onSubmit={async (submitted) => {
              await new Promise((r) => setTimeout(r, 600));
              setLastSubmission(submitted);
            }}
          />
        </div>
      ) : layout === "popup" ? (
        <div className="relative flex h-[520px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100/70 p-4 dark:border-neutral-800 dark:bg-neutral-950/70 sm:h-[580px] sm:p-6">
          <div className="max-w-sm space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              layout=&quot;popup&quot;
            </span>
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Floating Chat Popup Widget
            </h4>
            <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Anchors to the bottom corner of your viewport. Click the launcher pill to toggle, or click the expand icon in the popup header to switch into full screen.
            </p>
          </div>

          <ConversationalContact
            title="Let's talk about your project"
            description="We'll ask you a few quick questions to understand your requirements."
            layout="popup"
            contained
            open={overlayOpen}
            onOpenChange={setOverlayOpen}
            triggerLabel="Chat with us"
            mode={mode}
            theme={theme}
            showProgress={showProgress}
            allowBack
            autoAdvance={autoAdvance}
            showTimestamp={showTimestamp}
            showStatus
            statusText="Online"
            estimatedTime="~1 min"
            questions={LIVE_DEMO_QUESTIONS}
            onSubmit={async (submitted) => {
              await new Promise((r) => setTimeout(r, 600));
              setLastSubmission(submitted);
            }}
          />
        </div>
      ) : (
        <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-8 text-center dark:border-neutral-800 dark:bg-neutral-950/70">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            layout=&quot;fullscreen&quot;
          </span>
          <div className="max-w-md space-y-1.5">
            <h4 className="text-base font-semibold text-neutral-950 dark:text-white">
              Full-Screen Conversational Experience
            </h4>
            <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              Opens a distraction-free, full-viewport dialog with Escape key dismissal, focus trapping, and centered editorial spacing. Also supports{" "}
              <code className="font-mono">fullscreenDisplay=&quot;page&quot;</code> for dedicated <code className="font-mono">/contact</code> routes.
            </p>
          </div>

          <ConversationalContact
            title="Let's talk about your project"
            description="We'll ask you a few quick questions to understand your requirements."
            layout="fullscreen"
            fullscreenDisplay="overlay"
            open={overlayOpen}
            onOpenChange={setOverlayOpen}
            triggerLabel="Launch Full-Screen Contact"
            mode={mode}
            theme={theme}
            showProgress={showProgress}
            allowBack
            autoAdvance={autoAdvance}
            showTimestamp={showTimestamp}
            showStatus
            statusText="Online"
            estimatedTime="~1 min"
            questions={LIVE_DEMO_QUESTIONS}
            onSubmit={async (submitted) => {
              await new Promise((r) => setTimeout(r, 600));
              setLastSubmission(submitted);
            }}
          />
        </div>
      )}

      {/* Live Payload Output Inspector */}
      {lastSubmission && (
        <div className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-left dark:border-neutral-800 dark:bg-neutral-950">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            <span>Last Submitted Payload (onSubmit)</span>
            <button
              type="button"
              onClick={() => setLastSubmission(null)}
              className="cursor-pointer underline underline-offset-2 hover:text-neutral-900 dark:hover:text-white"
            >
              Clear
            </button>
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-800 dark:text-neutral-200">
            {JSON.stringify(lastSubmission, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

/* ========================================================================== */
/* 2. WORKING DOCUMENTATION EXAMPLES                                          */
/* ========================================================================== */

interface ExampleDefinition {
  id: string;
  title: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  code: string;
  render: () => React.ReactNode;
}

const BASIC_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "name",
    type: "text",
    question: "What's your name?",
    placeholder: "Alex Rivera",
    required: true,
  },
  {
    id: "email",
    type: "email",
    question: "Thanks, {name}. What's your email address?",
    placeholder: "alex@company.com",
    required: true,
  },
  {
    id: "message",
    type: "textarea",
    question: "How can we help?",
    placeholder: "Write a short message...",
    required: true,
  },
];

const AGENCY_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "name",
    type: "text",
    question: "Who are we speaking with?",
    placeholder: "Your full name",
    required: true,
  },
  {
    id: "company",
    type: "text",
    question: "What company or studio are you with, {name}?",
    placeholder: "Acme Labs",
  },
  {
    id: "services",
    type: "multiple-choice",
    question: "Which disciplines do you need help with?",
    required: true,
    options: [
      { value: "brand", label: "Brand Identity", description: "Visual system & guidelines" },
      { value: "product", label: "Product Design", description: "Web & mobile UI/UX" },
      { value: "engineering", label: "Frontend Engineering", description: "React, Next.js & motion" },
      { value: "audit", label: "Design System Audit", description: "Tokens, a11y & performance" },
    ],
  },
  {
    id: "budget",
    type: "choice",
    question: "What's your target project budget?",
    required: true,
    options: ["$10k – $25k", "$25k – $50k", "$50k – $100k", "$100k+"],
  },
  {
    id: "timeline",
    type: "select",
    question: "When are you hoping to launch?",
    placeholder: "Select a timeline...",
    options: [
      "Immediately (within 2 weeks)",
      "Next 1–2 months",
      "Next quarter",
      "Flexible / Exploratory",
    ],
  },
  {
    id: "email",
    type: "email",
    question: "Where should we send our proposal?",
    placeholder: "you@company.com",
    required: true,
  },
];

const SAAS_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "workEmail",
    type: "email",
    question: "What's your work email?",
    placeholder: "name@company.com",
    required: true,
  },
  {
    id: "seats",
    type: "number",
    question: "How many team seats do you need?",
    defaultValue: 25,
    min: 1,
    max: 50000,
    step: 5,
    required: true,
  },
  {
    id: "plan",
    type: "choice",
    question: "Which tier fits your workflow?",
    required: true,
    options: [
      { value: "growth", label: "Growth", badge: "Popular", description: "SSO & audit logs" },
      { value: "enterprise", label: "Enterprise", description: "Dedicated SLA & VPC" },
    ],
  },
  {
    id: "phone",
    type: "phone",
    question: "Optional phone number for a tailored walkthrough.",
    defaultCountryCode: "US",
  },
  {
    id: "consent",
    type: "consent",
    question: "Confirm you'd like our solutions team to contact you.",
    consentLabel: "I agree to the Privacy Policy and Terms of Service.",
    required: true,
  },
];

const SUPPORT_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "email",
    type: "email",
    question: "What email is associated with your account?",
    placeholder: "you@domain.com",
    required: true,
  },
  {
    id: "category",
    type: "select",
    question: "Which area are you having trouble with?",
    placeholder: "Choose a category...",
    required: true,
    options: [
      "Authentication & SSO",
      "Billing & Invoices",
      "API Rate Limits",
      "SDK / CLI Installation",
      "Bug Report",
      "Feature Request",
      "Account Security",
    ],
  },
  {
    id: "severity",
    type: "choice",
    question: "How urgent is this issue?",
    required: true,
    options: [
      { value: "low", label: "Low", description: "General question" },
      { value: "medium", label: "Medium", description: "Partial disruption" },
      { value: "high", label: "High", description: "Blocking workflow" },
      { value: "critical", label: "Critical", description: "Production outage" },
    ],
  },
  {
    id: "issue",
    type: "textarea",
    question: "Describe what happened and any steps to reproduce.",
    placeholder: "Share logs, browser version, or request IDs...",
    required: true,
    validation: { minLength: 10, message: "Please provide at least 10 characters of context." },
  },
];

const GUIDED_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "role",
    type: "choice",
    question: "What best describes your role?",
    required: true,
    options: [
      "Frontend Engineer",
      "Product Designer",
      "Founder / CTO",
      "Design Systems Lead",
    ],
  },
  {
    id: "stack",
    type: "multiple-choice",
    question: "Which tools are in your current stack?",
    required: true,
    options: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "email",
    type: "email",
    question: "Where should we send your onboarding kit?",
    placeholder: "you@company.com",
    required: true,
  },
];

const CONDITIONAL_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "need",
    type: "choice",
    question: "What do you need help with?",
    required: true,
    options: [
      "Web Development",
      "Mobile App Development",
      "Technical Support",
      "General Inquiry",
    ],
  },
  {
    id: "webType",
    type: "choice",
    question: "What type of website are you planning to build?",
    required: true,
    when: { questionId: "need", operator: "equals", value: "Web Development" },
    options: ["SaaS Platform", "Marketing Site", "E-Commerce", "Documentation"],
  },
  {
    id: "mobilePlatform",
    type: "multiple-choice",
    question: "Which mobile platforms are you targeting?",
    required: true,
    when: { questionId: "need", operator: "equals", value: "Mobile App Development" },
    options: ["iOS", "Android", "React Native / Expo"],
  },
  {
    id: "supportIssue",
    type: "textarea",
    question: "What's your issue?",
    placeholder: "Describe the problem you are experiencing...",
    required: true,
    when: { questionId: "need", operator: "equals", value: "Technical Support" },
  },
  {
    id: "email",
    type: "email",
    question: "Great — what's your email so we can follow up?",
    placeholder: "you@example.com",
    required: true,
  },
];

const DARK_THEME_QUESTIONS: ConversationalQuestion[] = [
  {
    id: "name",
    type: "text",
    question: "Welcome to Studio Noir. What's your name?",
    placeholder: "Jordan Vance",
    required: true,
  },
  {
    id: "focus",
    type: "choice",
    question: "What are we designing together, {name}?",
    required: true,
    options: ["Brand System", "Interactive Web", "Product Launch", "Advisory"],
  },
  {
    id: "email",
    type: "email",
    question: "Best email to send studio availability?",
    placeholder: "jordan@studio.co",
    required: true,
  },
];

const EXAMPLES: ExampleDefinition[] = [
  {
    id: "basic",
    title: "Basic Contact Form",
    badge: "Normal",
    description:
      "Embedded inline conversation card with personalized {name} interpolation.",
    icon: MessageSquare,
    code: `<ConversationalContact
  title="Get in touch"
  description="Send us a quick note and we'll respond within one business day."
  layout="inline"
  questions={basicQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Get in touch"
        description="Send us a quick note and we'll respond within one business day."
        estimatedTime="~30 sec"
        questions={BASIC_QUESTIONS}
      />
    ),
  },
  {
    id: "popup",
    title: "Chat Popup Widget",
    badge: 'layout="popup"',
    description:
      "Floating corner launcher with smooth spring popover and one-click expand to full screen.",
    icon: PanelBottomClose,
    code: `<ConversationalContact
  title="Support & Inquiries"
  description="Ask a quick question or request a callback."
  layout="popup"
  popupPosition="bottom-right"
  triggerLabel="Contact us"
  showStatus
  statusText="Online"
  questions={basicQuestions}
/>`,
    render: () => (
      <div className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100/60 p-4 dark:border-neutral-800 dark:bg-neutral-950/70 sm:h-[580px] sm:p-5">
        <p className="max-w-xs text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
          Preview of the floating popup widget anchored bottom-right. Use the corner button to minimize or reopen.
        </p>
        <ConversationalContact
          title="Support & Inquiries"
          description="Ask a quick question or request a callback."
          layout="popup"
          contained
          defaultOpen
          triggerLabel="Contact us"
          showStatus
          statusText="Online"
          questions={BASIC_QUESTIONS}
        />
      </div>
    ),
  },
  {
    id: "fullscreen",
    title: "Full-Screen Flow",
    badge: 'layout="fullscreen"',
    description:
      "Distraction-free full-viewport onboarding modal (or full page with fullscreenDisplay='page').",
    icon: Maximize2,
    code: `<ConversationalContact
  title="Start your project"
  description="A focused full-screen guided experience."
  layout="fullscreen"
  fullscreenDisplay="overlay"
  mode="guided"
  triggerLabel="Open Full-Screen Form"
  questions={agencyQuestions}
/>`,
    render: () => (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center dark:border-neutral-800 dark:bg-neutral-950">
        <p className="max-w-sm text-xs text-neutral-500 dark:text-neutral-400">
          Click below to launch the full-screen modal experience with Escape dismissal and focus trapping.
        </p>
        <ConversationalContact
          title="Start your project"
          description="A focused full-screen guided experience."
          layout="fullscreen"
          fullscreenDisplay="overlay"
          mode="guided"
          triggerLabel="Open Full-Screen Form"
          estimatedTime="~2 min"
          questions={AGENCY_QUESTIONS}
        />
      </div>
    ),
  },
  {
    id: "agency",
    title: "Agency Project Inquiry",
    badge: "Multi-type",
    description:
      "Captures disciplines (multiple-choice), budget range (choice cards), launch window (select), and contact email.",
    icon: Building2,
    code: `<ConversationalContact
  title="Start a project"
  description="Share your scope, budget, and timeline."
  estimatedTime="~2 min"
  showStatus
  statusText="Accepting Q1 projects"
  questions={agencyQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Start a project"
        description="Share your scope, budget, and timeline."
        estimatedTime="~2 min"
        showStatus
        statusText="Accepting Q1 projects"
        questions={AGENCY_QUESTIONS}
      />
    ),
  },
  {
    id: "saas",
    title: "SaaS Product Inquiry",
    badge: "B2B Lead Gen",
    description:
      "Qualifies enterprise leads with work email, numeric team seat stepper, plan cards, international phone, and consent.",
    icon: Sparkles,
    code: `<ConversationalContact
  title="Talk to sales"
  description="Get custom pricing and an architecture walkthrough."
  submitLabel="Request demo"
  questions={saasQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Talk to sales"
        description="Get custom pricing and an architecture walkthrough."
        submitLabel="Request demo"
        estimatedTime="~1 min"
        questions={SAAS_QUESTIONS}
      />
    ),
  },
  {
    id: "support",
    title: "Customer Support Form",
    badge: "Triage",
    description:
      "Routes support requests using a searchable select category, severity cards, and minimum-length issue validation.",
    icon: Headphones,
    code: `<ConversationalContact
  title="Contact support"
  description="We'll route your ticket directly to an engineer."
  showTimestamp
  submitLabel="Submit ticket"
  questions={supportQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Contact support"
        description="We'll route your ticket directly to an engineer."
        showTimestamp
        showStatus
        statusText="Median reply 18m"
        submitLabel="Submit ticket"
        questions={SUPPORT_QUESTIONS}
      />
    ),
  },
  {
    id: "guided",
    title: "Guided Mode",
    badge: 'mode="guided"',
    description:
      "Focused single-question-at-a-time presentation ideal for onboarding wizards and high-converting lead flows.",
    icon: Layers,
    code: `<ConversationalContact
  title="Workspace onboarding"
  description="Three quick steps to personalize your setup."
  mode="guided"
  showProgress
  allowBack
  questions={guidedQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Workspace onboarding"
        description="Three quick steps to personalize your setup."
        mode="guided"
        showProgress
        allowBack
        questions={GUIDED_QUESTIONS}
      />
    ),
  },
  {
    id: "conditional",
    title: "Conditional Question Flow",
    badge: "Branching",
    description:
      "Dynamically branches follow-up questions via `when` rules and automatically strips hidden fields from final submission.",
    icon: Wand2,
    code: `const questions: ConversationalQuestion[] = [
  {
    id: "need",
    type: "choice",
    question: "What do you need help with?",
    options: ["Web Development", "Mobile App Development", "Technical Support", "General Inquiry"],
    required: true,
  },
  {
    id: "webType",
    type: "choice",
    question: "What type of website are you planning to build?",
    when: { questionId: "need", operator: "equals", value: "Web Development" },
    options: ["SaaS Platform", "Marketing Site", "E-Commerce", "Documentation"],
    required: true,
  },
  {
    id: "supportIssue",
    type: "textarea",
    question: "What's your issue?",
    when: { questionId: "need", operator: "equals", value: "Technical Support" },
    required: true,
  },
  { id: "email", type: "email", question: "Great — what's your email?", required: true },
];`,
    render: () => (
      <ConversationalContact
        title="How can we assist?"
        description="Pick a path to see conditional follow-up questions."
        questions={CONDITIONAL_QUESTIONS}
      />
    ),
  },
  {
    id: "dark",
    title: "Dark Theme",
    badge: 'theme="dark"',
    description:
      'Force a crisp dark surface regardless of the surrounding page theme using `theme="dark"`.',
    icon: Moon,
    code: `<ConversationalContact
  title="Studio Noir"
  description="Tell us about your upcoming launch."
  theme="dark"
  showStatus
  statusText="Available"
  questions={darkQuestions}
/>`,
    render: () => (
      <ConversationalContact
        title="Studio Noir"
        description="Tell us about your upcoming launch."
        theme="dark"
        showStatus
        statusText="Available"
        questions={DARK_THEME_QUESTIONS}
      />
    ),
  },
];

const QUESTION_CONFIG_FIELDS = [
  {
    name: "id",
    type: "string",
    required: true,
    description:
      "Unique key for the question used in answers, conditional rules, and {id} string interpolation.",
  },
  {
    name: "type",
    type: '"text" | "email" | "phone" | "textarea" | "choice" | "multiple-choice" | "select" | "number" | "consent"',
    required: true,
    description: "Controls the rendered input primitive and built-in validation rules.",
  },
  {
    name: "question",
    type: "string | ((answers: ConversationalAnswers) => string)",
    required: true,
    description:
      "Prompt shown to the visitor. Supports {questionId} placeholders or a callback receiving current answers.",
  },
  {
    name: "description",
    type: "string | ((answers: ConversationalAnswers) => string)",
    description: "Optional helper subtitle displayed beneath the question text.",
  },
  {
    name: "placeholder",
    type: "string",
    description: "Input placeholder text (or fallback consent checkbox text).",
  },
  {
    name: "required",
    type: "boolean",
    default: "false",
    description: "Prevents advancing or skipping when the answer is empty or unchecked.",
  },
  {
    name: "defaultValue",
    type: "string | number | boolean | string[]",
    description: "Initial answer pre-filled when the conversation mounts or resets.",
  },
  {
    name: "options",
    type: "Array<string | { value, label, description?, badge?, icon? }>",
    description: "Selectable choices for choice, multiple-choice, and select types.",
  },
  {
    name: "min / max / step",
    type: "number",
    description: "Numeric bounds and stepper increment for type: 'number'.",
  },
  {
    name: "defaultCountryCode / countries",
    type: "string / ConversationalPhoneCountry[]",
    description: "Initial ISO country code and custom dial-code list for type: 'phone'.",
  },
  {
    name: "consentLabel",
    type: "string",
    description: "Checkbox label text for type: 'consent'.",
  },
  {
    name: "validation",
    type: "{ minLength?, maxLength?, min?, max?, pattern?, message?, custom? }",
    description:
      "Additional sync or async validation constraints and custom error message override.",
  },
  {
    name: "when",
    type: "ConversationalConditionRule | ConversationalConditionRule[] | ((answers) => boolean)",
    description:
      "Conditional visibility rule. Hidden questions are skipped and excluded from onSubmit payloads.",
  },
];

/* ========================================================================== */
/* 3. DOCUMENTATION EXAMPLES, QUESTION API & CUSTOMIZATION SECTION            */
/* ========================================================================== */

export function ConversationalContactExamplesAndReference() {
  const [selectedExampleId, setSelectedExampleId] = useState<string>(
    EXAMPLES[0].id
  );
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");

  const activeExample =
    EXAMPLES.find((ex) => ex.id === selectedExampleId) ?? EXAMPLES[0];

  return (
    <div className="mt-12 space-y-12">
      {/* Section: Interactive Examples */}
      <section id="examples" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
            Examples
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Interactive configurations across normal inline cards, floating chat popups, full-screen overlays, branching flows, and dark themes.
          </p>
        </div>

        {/* Example Selector Pills */}
        <div
          role="tablist"
          aria-label="ConversationalContact examples"
          className="flex flex-wrap gap-2"
        >
          {EXAMPLES.map((ex) => {
            const Icon = ex.icon;
            const isSelected = ex.id === activeExample.id;
            return (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedExampleId(ex.id);
                  setViewMode("preview");
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{ex.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Example Stage */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#0A0A0A]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 px-4 py-3 dark:border-neutral-800">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  {activeExample.title}
                </h3>
                <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                  {activeExample.badge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                {activeExample.description}
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100/80 p-0.5 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                type="button"
                onClick={() => setViewMode("preview")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  viewMode === "preview"
                    ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("code")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  viewMode === "code"
                    ? "bg-white text-neutral-950 shadow-2xs dark:bg-neutral-950 dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code</span>
              </button>
            </div>
          </div>

          {viewMode === "preview" ? (
            <div className="flex justify-center bg-neutral-50/50 p-4 dark:bg-neutral-950/60 sm:p-8">
              <div key={activeExample.id} className="w-full max-w-xl">
                {activeExample.render()}
              </div>
            </div>
          ) : (
            <CodeViewer
              embedded
              code={activeExample.code}
              filename={`${activeExample.id}-example.tsx`}
              language="tsx"
              maxHeight="420px"
            />
          )}
        </div>
      </section>

      {/* Section: Question Configuration API Reference */}
      <section id="question-schema" className="scroll-mt-24 space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
            Question Configuration Schema
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Fields supported by each item in{" "}
            <code className="font-mono text-neutral-800 dark:text-neutral-200">
              ConversationalQuestion
            </code>
            .
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-2xs dark:border-neutral-800 dark:bg-[#0A0A0A]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200/80 bg-neutral-50/70 font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-400">
                  <th className="px-5 py-3.5">Field</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Default</th>
                  <th className="px-5 py-3.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {QUESTION_CONFIG_FIELDS.map((field) => (
                  <tr
                    key={field.name}
                    className="transition-colors hover:bg-neutral-50/60 dark:hover:bg-neutral-900/40"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 align-top font-mono text-xs font-semibold text-neutral-950 dark:text-white">
                      <span>{field.name}</span>
                      {field.required && (
                        <span className="ml-1.5 rounded bg-neutral-900 px-1.5 py-0.5 font-sans text-[10px] font-medium text-white dark:bg-white dark:text-black">
                          required
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 align-top">
                      <code className="inline-block rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                        {field.type}
                      </code>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 align-top font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {field.default ? (
                        <code className="rounded border border-neutral-200 bg-neutral-100/80 px-2 py-0.5 text-[11px] text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                          {field.default}
                        </code>
                      ) : (
                        <span className="text-neutral-400 dark:text-neutral-600">—</span>
                      )}
                    </td>
                    <td className="min-w-[220px] px-5 py-3.5 align-top text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {field.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section: Customization */}
      <section id="customization" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
            Customization
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Choose between inline, popup, and full-screen layouts, customize slot classes, and wire async validation or backend handlers.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Three Layouts: Inline, Popup &amp; Full Screen
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Use <code className="font-mono">layout=&quot;inline&quot;</code> for embedded sections,{" "}
              <code className="font-mono">layout=&quot;popup&quot;</code> for a corner floating widget with expand-to-fullscreen support, or{" "}
              <code className="font-mono">layout=&quot;fullscreen&quot;</code> (either as an{" "}
              <code className="font-mono">&quot;overlay&quot;</code> dialog or direct{" "}
              <code className="font-mono">&quot;page&quot;</code> canvas).
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Themes, Slots &amp; Dynamic Interpolation
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Set <code className="font-mono">theme=&quot;system&quot; | &quot;light&quot; | &quot;dark&quot;</code>, override any slot via{" "}
              <code className="font-mono">classNames</code>, and personalize prompts with{" "}
              <code className="font-mono">{`"{name}"`}</code> placeholders or{" "}
              <code className="font-mono">(answers) =&gt; string</code>.
            </p>
          </div>
        </div>

        <CodeViewer
          code={`<ConversationalContact
  layout="popup"
  popupPosition="bottom-right"
  triggerLabel="Talk to us"
  theme="dark"
  mode="chat"
  classNames={{
    userBubble: "bg-indigo-600 text-white",
    submitButton: "bg-indigo-600 text-white hover:bg-indigo-500",
  }}
  questions={[
    {
      id: "name",
      type: "text",
      question: "What's your name?",
      required: true,
    },
    {
      id: "email",
      type: "email",
      question: "Nice to meet you, {name}! What's your work email?",
      required: true,
    },
  ]}
  onSubmit={async (answers) => {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers),
    });
    if (!res.ok) throw new Error("Failed to send message.");
  }}
/>`}
          filename="custom-conversational-contact.tsx"
          language="tsx"
        />
      </section>
    </div>
  );
}
