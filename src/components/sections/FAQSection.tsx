"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "What is BoseUI?",
    answer:
      "BoseUI is an open-source React library of animated components with tunable spring physics and zero-dependency TypeScript hooks, built with Framer Motion and Tailwind CSS.",
  },
  {
    question: "Why copy-paste components instead of installing an npm package?",
    answer:
      "Copying the component file into your repository means zero runtime package lock-in, full TypeScript ownership, and no fighting library overrides when you customize styles or springs.",
  },
  {
    question: "Can I tune the spring physics before copying?",
    answer:
      "Yes. Interactive component demos let you adjust spring settings such as stiffness, damping, and mass live, and the generated usage snippet updates to match.",
  },
  {
    question: "How do I install components?",
    answer:
      "Run npx shadcn@latest add https://boseui.site/r/<component>.json with npm, pnpm, or bun. The source file is copied directly into your project's component directory.",
  },
  {
    question: "Are the hooks really zero-dependency?",
    answer:
      "Yes. Every hook in the hooks directory uses only React and standard browser APIs with SSR safety guards, so you can paste a single TypeScript file with no extra packages.",
  },
  {
    question: "Is BoseUI free to use?",
    answer:
      "Yes. BoseUI is open source under the MIT license. You can use it in personal and commercial projects for free.",
  },
  {
    question: "Does BoseUI support Next.js App Router?",
    answer:
      "Yes. All components work with the Next.js 14+ App Router, React Server Components, and standard client-side React frameworks.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section>
      <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800/80">
        <h2 className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
          Frequently asked questions
        </h2>
      </div>

      <div className="mt-4 divide-y divide-neutral-100 border-b border-neutral-100 dark:divide-neutral-800/80 dark:border-neutral-800/80">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={faq.question} className="py-3.5">
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between rounded py-1 text-left text-sm font-medium text-neutral-950 transition-colors hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 dark:text-white dark:hover:text-neutral-300 dark:focus-visible:ring-white"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-neutral-950 dark:text-white" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pt-2 pb-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-sm">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
