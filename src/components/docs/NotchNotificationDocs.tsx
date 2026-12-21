"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Download,
  Info,
  Layers,
  Pin,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  NotchNotificationProvider,
  useNotchNotification,
  type NotchNotificationPosition,
  type NotchNotificationVariant,
} from "@/components/ui/NotchNotification";
import { cn } from "@/lib/utils";

const DURATION_PRESETS = [
  { label: "2.5s", value: 2500 },
  { label: "5s", value: 5000 },
  { label: "8s", value: 8000 },
  { label: "Persistent", value: 0 },
] as const;

const POSITIONS: NotchNotificationPosition[] = [
  "top-center",
  "top-left",
  "top-right",
];

function NotchNotificationControls({
  position,
  onPositionChange,
}: {
  position: NotchNotificationPosition;
  onPositionChange: (pos: NotchNotificationPosition) => void;
}) {
  const notch = useNotchNotification();
  const [duration, setDuration] = useState<number>(5000);
  const [defaultExpanded, setDefaultExpanded] = useState<boolean>(false);
  const [backdropBlur, setBackdropBlur] = useState<boolean>(true);
  const [expandable, setExpandable] = useState<boolean>(true);

  const fireVariant = (variant: NotchNotificationVariant) => {
    const common = {
      duration,
      position,
      defaultExpanded,
      backdropBlur,
      expandable,
      meta: "now",
    };

    switch (variant) {
      case "success":
        notch.success("Deployment live", {
          ...common,
          description:
            "Production build v2.4.1 passed all edge checks and rolled out globally in 1.8s.",
        });
        break;
      case "error":
        notch.error("Build failed", {
          ...common,
          description:
            "Type check exited with 2 errors in src/app/page.tsx. Inspect logs to retry.",
        });
        break;
      case "warning":
        notch.warning("Rate limit approaching", {
          ...common,
          description:
            "API workspace has consumed 84% of its hourly request quota.",
        });
        break;
      case "info":
        notch.info("Sync completed", {
          ...common,
          description:
            "All 142 local registry manifests are now aligned with remote.",
        });
        break;
      case "default":
      default:
        notch.notify({
          ...common,
          variant: "default",
          title: "New activity",
          description:
            "Rishabh shared a new motion preset in the BoseUI workspace.",
        });
        break;
    }
  };

  const fireCustomContent = () => {
    const id = notch.notify({
      title: "AirDrop received",
      description: "launch-reel-final.mp4 (42.8 MB) is ready to inspect.",
      icon: <Sparkles className="h-3.5 w-3.5" />,
      duration: 0,
      position,
      defaultExpanded: true,
      backdropBlur,
      expandable: true,
      meta: "42 MB",
      children: (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => notch.dismiss(id)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-neutral-950"
          >
            <Download className="h-3.5 w-3.5" />
            Save File
          </button>
          <button
            type="button"
            onClick={() => notch.dismiss(id)}
            className="inline-flex items-center justify-center gap-1 rounded-full border border-neutral-900/15 bg-neutral-900/[0.06] px-3 py-1.5 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-900/[0.12] dark:border-white/15 dark:bg-white/10 dark:text-white/90 dark:hover:bg-white/20"
          >
            Preview
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      ),
    });
  };

  const firePersistent = () => {
    notch.info("Recording session active", {
      icon: <Pin className="h-3.5 w-3.5" />,
      description:
        "This notification stays pinned until you click the dismiss button or press Escape.",
      duration: 0,
      position,
      defaultExpanded,
      backdropBlur,
      expandable,
      meta: "live",
    });
  };

  const fireStackBurst = () => {
    notch.info("Checking dependencies", {
      description: "Verified 48 workspace packages against lockfile.",
      duration,
      position,
      backdropBlur,
      expandable,
      meta: "1/3",
    });

    setTimeout(() => {
      notch.warning("Cache miss detected", {
        description: "Rebuilding static manifest chunk for /components.",
        duration,
        position,
        backdropBlur,
        expandable,
        meta: "2/3",
      });
    }, 240);

    setTimeout(() => {
      notch.success("Registry published", {
        description: "Edge cache invalidated across 32 global POPs.",
        duration,
        position,
        backdropBlur,
        expandable,
        meta: "3/3",
      });
    }, 480);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 rounded-2xl border border-neutral-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-neutral-950/70">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-white">
            NotchNotification Interactive Playground
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Triggers emerge live from the top edge of your viewport. Click any
            pill to expand or collapse.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 font-mono text-[11px] text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {notch.notifications.length} active
          </span>
          {notch.notifications.length > 0 && (
            <button
              type="button"
              onClick={notch.dismissAll}
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/10"
            >
              <Trash2 className="h-3 w-3" />
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Variant Triggers */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          Semantic Variants
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fireVariant("default")}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <Bell className="h-3.5 w-3.5 text-neutral-500 dark:text-white/80" />
            Default
          </button>
          <button
            type="button"
            onClick={() => fireVariant("success")}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Success
          </button>
          <button
            type="button"
            onClick={() => fireVariant("error")}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
          >
            <AlertCircle className="h-3.5 w-3.5" />
            Error
          </button>
          <button
            type="button"
            onClick={() => fireVariant("warning")}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Warning
          </button>
          <button
            type="button"
            onClick={() => fireVariant("info")}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
          >
            <Info className="h-3.5 w-3.5" />
            Info
          </button>
        </div>
      </div>

      {/* Showcase Scenarios */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
          Rich Scenarios
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fireCustomContent}
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-neutral-950"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Custom Content + Actions
          </button>
          <button
            type="button"
            onClick={firePersistent}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <Pin className="h-3.5 w-3.5" />
            Persistent (duration=0)
          </button>
          <button
            type="button"
            onClick={fireStackBurst}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <Layers className="h-3.5 w-3.5" />
            Stack Burst (×3)
          </button>
        </div>
      </div>

      {/* Configuration Row */}
      <div className="grid grid-cols-1 gap-4 border-t border-neutral-200/80 pt-4 sm:grid-cols-2 dark:border-white/10">
        {/* Duration */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Auto-dismiss duration
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDuration(preset.value)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors",
                  duration === preset.value
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-white/5 dark:text-neutral-400 dark:hover:bg-white/10"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Position */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Top viewport position
          </span>
          <div className="flex flex-wrap gap-1.5">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => onPositionChange(pos)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors",
                  position === pos
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-white/5 dark:text-neutral-400 dark:hover:bg-white/10"
                )}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Behavior Toggles */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-600 dark:text-neutral-300">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={expandable}
            onChange={(e) => setExpandable(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:accent-white"
          />
          Expandable
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={defaultExpanded}
            onChange={(e) => setDefaultExpanded(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:accent-white"
          />
          Start expanded
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={backdropBlur}
            onChange={(e) => setBackdropBlur(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900 dark:accent-white"
          />
          Backdrop blur
        </label>
      </div>
    </div>
  );
}

export function NotchNotificationPreviewStage({
  className,
}: {
  className?: string;
}) {
  const [position, setPosition] =
    useState<NotchNotificationPosition>("top-center");

  return (
    <NotchNotificationProvider position={position} maxVisible={4}>
      <div
        className={cn(
          "flex w-full items-center justify-center p-4 sm:p-8",
          className
        )}
      >
        <NotchNotificationControls
          position={position}
          onPositionChange={setPosition}
        />
      </div>
    </NotchNotificationProvider>
  );
}

export default NotchNotificationPreviewStage;
