import type { PulseComponentMeta } from "../../types/component";

export const ConversationalContactMeta: PulseComponentMeta = {
  title: "Conversational Contact",
  description:
    "Deterministic conversational contact and onboarding form that guides visitors one question at a time with conditional branching, nine input types, validation, and Framer Motion transitions.",
  tagline:
    "Guided one-question-at-a-time contact form with chat and guided presentation modes.",
  category: "Inputs",
  badges: ["New", "Forms", "Conditional Logic", "A11y Ready"],
  createdAt: "2026-12-12",
  featured: true,
  keywords: [
    "conversational contact",
    "conversational form",
    "multi step form",
    "typeform",
    "contact form",
    "onboarding flow",
    "conditional questions",
    "chat form",
  ],
  features: [
    "Supports 9 input types: text, email, phone (with country dial codes), textarea, choice, multiple-choice, select (searchable), number (with steppers), and consent.",
    "Two interchangeable presentation modes (chat and guided) plus three container layouts: inline (normal card), popup (floating chat widget), and fullscreen (overlay dialog or full-page canvas).",
    "Popup widget includes a floating corner launcher, smooth spring expand/collapse, and optional header expand-to-fullscreen toggle.",
    "Declarative or callback conditional visibility (when) with dynamic answer interpolation ({name}) and automatic exclusion of hidden answers on submit.",
    "Preserves all entered answers across Back navigation, message editing, and failed submission retries.",
    "Themeable for system, light, or dark surfaces with full classNames slot customization.",
  ],
  accessibility: [
    "Announces every step transition and submission status via a polite aria-live region.",
    "Binds semantic labels, aria-invalid, aria-describedby, and role='alert' error messages for every input type.",
    "Keyboard-operable choice cards, searchable listbox dropdown (Up/Down/Enter/Escape), and Shift+Enter multiline support.",
    "Honors prefers-reduced-motion across message entrances, progress bar, and completion checkmark.",
    "Uses icons, borders, and explicit text labels alongside color to convey selected and invalid states.",
  ],
  props: [
    {
      name: "questions",
      type: "ConversationalQuestion[]",
      required: true,
      description:
        "Ordered array of deterministic question definitions supporting 9 input types, validation rules, and conditional visibility.",
    },
    {
      name: "title",
      type: "string",
      default: '"Let\'s talk about your project"',
      description: "Heading displayed in the conversation header.",
    },
    {
      name: "description",
      type: "string",
      default:
        '"We\'ll ask you a few quick questions to understand your requirements."',
      description: "Supporting subtitle displayed under the header title.",
    },
    {
      name: "mode",
      type: '"chat" | "guided"',
      default: '"chat"',
      description:
        "Presentation mode: persistent messaging thread (chat) or focused single-question card (guided).",
    },
    {
      name: "layout",
      type: '"inline" | "popup" | "fullscreen"',
      default: '"inline"',
      description:
        "Container layout: embedded card (inline), floating corner chat widget (popup), or immersive full-viewport experience (fullscreen).",
    },
    {
      name: "fullscreenDisplay",
      type: '"overlay" | "page"',
      default: '"overlay"',
      description:
        "For layout='fullscreen': opens as a full-screen modal dialog with trigger/open state ('overlay') or renders directly as a full-bleed page ('page').",
    },
    {
      name: "popupPosition",
      type: '"bottom-right" | "bottom-left"',
      default: '"bottom-right"',
      description: "Corner anchor for the floating launcher and popup window when layout='popup'.",
    },
    {
      name: "allowExpand",
      type: "boolean",
      default: "true",
      description: "Shows an expand/collapse button in popup mode to toggle into fullscreen.",
    },
    {
      name: "contained",
      type: "boolean",
      default: "false",
      description:
        "Renders popup or fullscreen overlays relative to the nearest positioned parent instead of document.body.",
    },
    {
      name: "open",
      type: "boolean",
      description: "Controlled open state for layout='popup' or fullscreen overlay.",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: "Initial uncontrolled open state for layout='popup' or fullscreen overlay.",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired when popup or fullscreen overlay opens or closes.",
    },
    {
      name: "trigger",
      type: "React.ReactNode",
      description: "Custom launcher element for popup or fullscreen overlay.",
    },
    {
      name: "triggerLabel",
      type: "string",
      default: '"Contact us"',
      description: "Default launcher button label when trigger is not provided.",
    },
    {
      name: "theme",
      type: '"system" | "light" | "dark"',
      default: '"system"',
      description:
        "Visual theme mode. Forces light/dark surfaces independently or follows the host theme.",
    },
    {
      name: "showProgress",
      type: "boolean",
      default: "true",
      description:
        "Displays the animated progress bar, step counter (Step X of Y), and percentage.",
    },
    {
      name: "allowBack",
      type: "boolean",
      default: "true",
      description:
        "Allows returning to previous steps via the Back button or editing past user messages.",
    },
    {
      name: "autoAdvance",
      type: "boolean",
      default: "true",
      description:
        "Automatically advances to the next step when selecting a single-choice option.",
    },
    {
      name: "showTimestamp",
      type: "boolean",
      default: "false",
      description:
        "Displays client-side message timestamps below assistant and user bubbles in chat mode.",
    },
    {
      name: "avatar",
      type: "React.ReactNode",
      description:
        "Optional brand icon or avatar rendered in the header. Pass null to hide the default icon.",
    },
    {
      name: "statusText",
      type: "string",
      description:
        "Optional status pill text (for example 'Online' or 'Replies in 2h') shown next to the title.",
    },
    {
      name: "showStatus",
      type: "boolean",
      default: "false",
      description:
        "Displays the subtle green status indicator badge in the header.",
    },
    {
      name: "estimatedTime",
      type: "string",
      description:
        "Optional completion time badge shown in the header (for example '~1 min').",
    },
    {
      name: "submitLabel",
      type: "string",
      default: '"Send message"',
      description: "Label for the final submission button on the last step.",
    },
    {
      name: "continueLabel",
      type: "string",
      default: '"Continue"',
      description: "Label for the next-step button on intermediate steps.",
    },
    {
      name: "skipLabel",
      type: "string",
      default: '"Skip"',
      description: "Label for the skip button on optional questions.",
    },
    {
      name: "successTitle",
      type: "string",
      default: '"Message received"',
      description: "Heading shown on the completion screen after submission.",
    },
    {
      name: "successMessage",
      type: "string",
      default:
        '"Thanks for reaching out. We\'ll review your details and get back to you shortly."',
      description:
        "Confirmation message shown on the completion screen after submission.",
    },
    {
      name: "resetLabel",
      type: "string",
      default: '"Send another message"',
      description: "Button label to start a fresh conversation from the completion screen.",
    },
    {
      name: "initialAnswers",
      type: "ConversationalAnswers",
      description:
        "Optional initial answer map merged over question defaultValue entries.",
    },
    {
      name: "onSubmit",
      type: "(answers: ConversationalAnswers) => void | Promise<void>",
      description:
        "Async or sync callback invoked with the final visible answers map.",
    },
    {
      name: "onAnswerChange",
      type: "(questionId: string, value: ConversationalAnswerValue, answers: ConversationalAnswers) => void",
      description:
        "Callback fired whenever an answer value changes.",
    },
    {
      name: "onStepChange",
      type: "(stepIndex: number, question: ConversationalQuestion | null, visibleQuestions: ConversationalQuestion[]) => void",
      description:
        "Callback fired when the active step or visible question set changes.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional Tailwind CSS classes for the root container.",
    },
    {
      name: "classNames",
      type: "ConversationalClassNames",
      description:
        "Slot-level class overrides for header, progress, conversation, bubbles, inputArea, optionCard, submitButton, and successState.",
    },
  ],
  usageCode: `import { ConversationalContact } from "@/components/ui/conversational-contact";

export default function ContactPage() {
  return (
    <ConversationalContact
      title="Let's work together"
      description="Tell us a little about your project."
      mode="chat"
      showProgress
      allowBack
      estimatedTime="~1 min"
      questions={[
        {
          id: "name",
          type: "text",
          question: "Hey! What's your name?",
          placeholder: "Your full name",
          required: true,
        },
        {
          id: "email",
          type: "email",
          question: "Nice to meet you, {name}! What's your email address?",
          placeholder: "you@example.com",
          required: true,
        },
        {
          id: "service",
          type: "choice",
          question: "What are you interested in?",
          options: [
            "Web Development",
            "Mobile App",
            "UI/UX Design",
            "Other",
          ],
          required: true,
        },
        {
          id: "message",
          type: "textarea",
          question: "Tell us about your project.",
          placeholder: "Describe your idea...",
        },
      ]}
      onSubmit={async (answers) => {
        console.log("Contact submission:", answers);
      }}
    />
  );
}`,
};

export default ConversationalContactMeta;
