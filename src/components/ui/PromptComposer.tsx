"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PromptComposerProps {
  models?: string[];
  placeholder?: string;
  onSubmit?: (payload: { prompt: string; model: string; attachments: string[] }) => void;
  className?: string;
}

const DEFAULT_MODELS = ["Fast", "Balanced", "Reasoning"];

export function PromptComposer({
  models = DEFAULT_MODELS,
  placeholder = "Ask anything or describe a component change...",
  onSubmit,
  className,
}: PromptComposerProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(models[1] ?? models[0] ?? "Default");
  const [attachments, setAttachments] = useState<string[]>(["hero.tsx"]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [prompt]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const addSampleAttachment = () => {
    const candidates = ["tokens.ts", "navbar.tsx", "layout.tsx", "motion.ts"];
    const next = candidates.find((c) => !attachments.includes(c));
    if (next) setAttachments((prev) => [...prev, next]);
  };

  const removeAttachment = (name: string) => {
    setAttachments((prev) => prev.filter((item) => item !== name));
  };

  const handleAction = () => {
    if (isGenerating) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setIsGenerating(false);
      return;
    }

    const trimmed = prompt.trim();
    if (!trimmed) return;

    onSubmit?.({ prompt: trimmed, model, attachments });
    setPrompt("");
    setIsGenerating(true);
    timerRef.current = setTimeout(() => setIsGenerating(false), 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAction();
    }
  };

  const canSend = prompt.trim().length > 0 || isGenerating;

  return (
    <div
      className={cn(
        "w-full max-w-xl rounded-2xl border border-neutral-200 bg-white p-3 shadow-xs transition-colors focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-[#0d0d0f] dark:focus-within:border-neutral-600",
        className
      )}
    >
      {/* Attachment chips */}
      <AnimatePresence initial={false}>
        {attachments.length > 0 && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            className="mb-2 flex flex-wrap gap-1.5 overflow-hidden"
          >
            <AnimatePresence initial={false}>
              {attachments.map((file) => (
                <motion.span
                  key={file}
                  layout
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 450, damping: 30 }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                >
                  <span>{file}</span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(file)}
                    aria-label={`Remove ${file}`}
                    className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-growing textarea */}
      <textarea
        ref={textareaRef}
        rows={2}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Prompt input"
        className="w-full resize-none bg-transparent px-1 text-sm leading-relaxed text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-white dark:placeholder:text-neutral-500"
      />

      {/* Footer toolbar */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 dark:border-neutral-800/80">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={addSampleAttachment}
            aria-label="Attach context file"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <Paperclip className="h-3.5 w-3.5" />
          </button>

          <div
            role="tablist"
            aria-label="Model mode"
            className="inline-flex items-center rounded-md border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-900"
          >
            {models.map((m) => {
              const active = m === model;
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setModel(m)}
                  className={cn(
                    "relative rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                    active
                      ? "bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                  )}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <motion.button
          type="button"
          disabled={!canSend}
          onClick={handleAction}
          aria-label={isGenerating ? "Stop generation" : "Send prompt"}
          whileTap={shouldReduceMotion || !canSend ? undefined : { scale: 0.92 }}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500",
            canSend
              ? "bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              : "cursor-not-allowed bg-neutral-200 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-600"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isGenerating ? (
              <motion.span
                key="stop"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.12 }}
              >
                <Square className="h-3 w-3 fill-current" />
              </motion.span>
            ) : (
              <motion.span
                key="send"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.12 }}
              >
                <ArrowUp className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

export default PromptComposer;
