"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { HOME_FAQS } from "./home-faq-data";

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section aria-labelledby="faq-heading">
      <div className="border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80">
        <h2
          id="faq-heading"
          className="font-sans text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl"
        >
          Common questions
        </h2>
      </div>

      <div className="mt-2 divide-y divide-neutral-200/70 border-b border-neutral-200/70 dark:divide-neutral-800/80 dark:border-neutral-800/80">
        {HOME_FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={faq.question} className="py-3.5">
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded py-1 text-left text-sm font-medium text-neutral-950 transition-colors hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-white dark:hover:text-neutral-300"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-200 dark:text-neutral-400 ${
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
                    <p className="max-w-[68ch] pt-2 pb-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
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
