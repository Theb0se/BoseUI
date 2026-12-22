"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Camera, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AvatarUploaderProps {
  /** Fallback initials shown before an image is picked. Default: "RB" */
  initials?: string;
  /** Called with the selected File (or null on removal). */
  onFileChange?: (file: File | null) => void;
  className?: string;
}

export function AvatarUploader({
  initials = "RB",
  onFileChange,
  className,
}: AvatarUploaderProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
    onFileChange?.(file);
  };

  const remove = () => {
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
    onFileChange?.(null);
  };

  return (
    <div className={cn("inline-flex items-center gap-4", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0] ?? null);
        }}
        className="relative"
      >
        <motion.button
          type="button"
          onClick={() => inputRef.current?.click()}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          aria-label="Upload profile photo"
          className={cn(
            "group relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
            dragging
              ? "border-rose-500 bg-rose-50 dark:bg-rose-950/30"
              : "border-neutral-200 bg-neutral-100 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-600"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {previewUrl ? (
              <motion.img
                key="img"
                src={previewUrl}
                alt="Avatar preview"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.2 }}
                className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
            ) : (
              <motion.span
                key="initials"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-mono text-lg font-semibold text-neutral-600 dark:text-neutral-300"
              >
                {initials}
              </motion.span>
            )}
          </AnimatePresence>

          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Camera className="h-4 w-4" />
          </span>
        </motion.button>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </div>

      <div className="space-y-1.5 text-left">
        <p className="text-sm font-medium text-neutral-950 dark:text-white">
          Profile photo
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Click or drop an image (PNG, JPG).
        </p>
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
          >
            {previewUrl ? "Replace" : "Upload"}
          </button>
          {previewUrl && (
            <button
              type="button"
              onClick={remove}
              aria-label="Remove photo"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3 w-3" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AvatarUploader;
