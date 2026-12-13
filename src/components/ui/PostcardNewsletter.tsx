"use client";

import React, {
  forwardRef,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PostcardNewsletterProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onSubmit"> {
  heading?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  footnote?: string;
  onSubscribe?: (email: string) => Promise<void> | void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FLIGHT_SECONDS = 2.8;
const STEPS = 60;

const AIRMAIL: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg,#e0483e 0 11px,transparent 11px 17px,#2f62d9 17px 28px,transparent 28px 34px)",
};

/* ---------- Postage stamp ---------- */
function Stamp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 68" className={className} aria-hidden="true">
      <rect x="2" y="2" width="52" height="64" fill="#fff" />
      <rect x="7" y="7" width="42" height="54" fill="#8ec5ff" />
      <circle cx="35" cy="22" r="7" fill="#ffd166" />
      <path d="M7 50L21 30L34 50Z" fill="#2f62d9" />
      <path d="M19 52L36 34L49 52V61H19Z" fill="#1b2a4a" />
      <path d="M7 50Q22 44 49 54V61H7Z" fill="#e0483e" />
      {/* perforations */}
      <rect
        x="2" y="2" width="52" height="64" fill="none"
        className="stroke-white dark:stroke-[#141c2e]"
        strokeWidth="4" strokeLinecap="round" strokeDasharray="0 6.45"
      />
    </svg>
  );
}

function Postmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 56" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      <circle cx="28" cy="28" r="24" />
      <circle cx="28" cy="28" r="17" strokeDasharray="3 3" />
      {[18, 26, 34, 42].map((y) => (
        <path key={y} d={`M50 ${y}q8 -5 15 0t15 0t15 0t15 0`} />
      ))}
    </svg>
  );
}

/* ---------- Flight path ---------- */
type Point = [number, number];

const bezier = (p: Point[], t: number): Point => {
  const m = 1 - t;
  const w = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
  return [
    w.reduce((sum, k, i) => sum + k * p[i][0], 0),
    w.reduce((sum, k, i) => sum + k * p[i][1], 0),
  ];
};

function buildFlight(originX: number, originY: number) {
  const s = Math.min(1, window.innerWidth / 520);
  const endX = window.innerWidth - originX + 220;
  const endY = -originY - 180;

  // lift out of the box → swoop around → leave the screen
  const segments: Point[][] = [
    [[0, 0], [0, -150 * s], [-190 * s, -160 * s], [-170 * s, -20]],
    [[-170 * s, -20], [-150 * s, 120 * s], [140 * s, 70 * s], [165 * s, -100 * s]],
    [[165 * s, -100 * s], [190 * s, -270 * s], [endX * 0.5, endY * 0.6], [endX, endY]],
  ];

  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const u = Math.pow(t, 1.25) * segments.length;
    const index = Math.min(Math.floor(u), segments.length - 1);
    const [x, y] = bezier(segments[index], u - index);
    const [nx, ny] = bezier(segments[index], Math.min(u - index + 0.02, 1.02));
    const scale =
      t < 0.18 ? 0.6 + (t / 0.18) * 0.55 : 1.15 - 0.9 * Math.pow((t - 0.18) / 0.82, 1.4);

    return {
      x,
      y,
      scale,
      angle: (Math.atan2(ny - y, nx - x) * 180) / Math.PI,
      bank: Math.max(-28, Math.min(28, (nx - x) * 3)),
      flutter: Math.sin(t * Math.PI * 5) * 28,
    };
  });
}

type Flight = { x: number; y: number; email: string; path: ReturnType<typeof buildFlight> };

function FlyingPostcard({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const { path, x, y, email } = flight;

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* dashed trail left behind */}
      {path.map((p, i) =>
        i % 2 === 0 && i > 2 ? (
          <motion.span
            key={i}
            className={cn(
              "absolute h-[3px] w-3 rounded-full",
              i % 4 === 0 ? "bg-[#e0483e]" : "bg-[#2f62d9]"
            )}
            style={{ left: x + p.x - 6, top: y + p.y, rotate: p.angle }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0] }}
            transition={{ delay: (i / STEPS) * FLIGHT_SECONDS + 0.08, duration: 0.8 }}
          />
        ) : null
      )}

      <div className="absolute h-0 w-0" style={{ left: x, top: y }}>
        <motion.div
          className="absolute -left-[120px] -top-[77px] h-[154px] w-[240px] rounded-lg p-[6px] shadow-2xl shadow-black/30"
          style={{ ...AIRMAIL, backgroundColor: "#fff", transformPerspective: 700 }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{
            x: path.map((p) => p.x),
            y: path.map((p) => p.y),
            scale: path.map((p) => p.scale),
            rotate: path.map((p) => p.bank),
            rotateY: path.map((p) => p.flutter),
            opacity: 1,
          }}
          transition={{ duration: FLIGHT_SECONDS, ease: "linear", opacity: { duration: 0.15 } }}
          onAnimationComplete={onDone}
        >
          <div className="relative h-full w-full rounded-[4px] bg-white p-3 text-[#1b2a4a] dark:bg-[#141c2e] dark:text-white">
            <Stamp className="absolute right-2 top-2 h-12 w-10 rotate-3" />
            <Postmark className="absolute right-8 top-3 h-9 w-[70px] -rotate-12 opacity-40" />
            <p className="font-serif text-xl italic">Hello!</p>
            <p className="mt-9 text-[10px] opacity-60">To</p>
            <p className="truncate border-b border-current/20 pb-0.5 text-xs font-semibold">{email}</p>
          </div>
        </motion.div>
      </div>
    </div>,
    document.body
  );
}

/* ---------- Component ---------- */
export const PostcardNewsletter = forwardRef<HTMLDivElement, PostcardNewsletterProps>(
  (
    {
      className,
      heading = "Stay in the loop",
      description = "Weekly updates on new components and releases. No spam.",
      placeholder = "Enter your email",
      buttonLabel = "Subscribe",
      footnote = "Unsubscribe anytime. We never share your email.",
      onSubscribe,
      ...props
    },
    ref
  ) => {
    const reduceMotion = useReducedMotion();
    const inputId = useId();
    const errorId = useId();
    const boxRef = useRef<HTMLDivElement>(null);
    const busy = useRef(false);

    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<"idle" | "submitting" | "flying" | "success">("idle");
    const [flight, setFlight] = useState<Flight | null>(null);
    const [shake, setShake] = useState(0);

    const fail = (message: string) => {
      setError(message);
      setShake((n) => n + 1);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (busy.current) return;

      const value = email.trim();
      if (!value) return fail("Please enter your email address.");
      if (!EMAIL_PATTERN.test(value)) return fail("Please enter a valid email address.");

      busy.current = true;
      setError(null);
      setStatus("submitting");

      try {
        if (onSubscribe) await onSubscribe(value);
        else await new Promise((resolve) => setTimeout(resolve, 500));

        setEmail(value);
        const rect = boxRef.current?.getBoundingClientRect();
        if (reduceMotion || !rect) {
          setStatus("success");
          return;
        }
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        setFlight({ x, y, email: value, path: buildFlight(x, y) });
        setStatus("flying");
      } catch (err) {
        setStatus("idle");
        fail(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
      } finally {
        busy.current = false;
      }
    };

    const locked = status !== "idle";

    return (
      <div
        ref={ref}
        data-slot="postcard-newsletter"
        className={cn("group/card relative isolate w-full max-w-[440px]", className)}
        {...props}
      >
        {/* second postcard peeking from behind */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rotate-3 rounded-2xl bg-[#2f62d9]/15 transition-transform duration-300 group-hover/card:rotate-[5deg] motion-reduce:transition-none dark:bg-[#2f62d9]/25"
        />

        <div
          ref={boxRef}
          className="rounded-2xl bg-white p-[9px] shadow-[0_24px_50px_-20px_rgba(27,42,74,0.35)] dark:bg-[#141c2e]"
          style={AIRMAIL}
        >
          <div className="flex min-h-[340px] flex-col justify-center rounded-[10px] bg-white p-6 text-[#1b2a4a] dark:bg-[#141c2e] dark:text-slate-50 sm:p-7">
            {status !== "success" ? (
              <motion.div
                animate={{ opacity: status === "flying" ? 0.25 : 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-[2rem] font-semibold leading-[1.05] tracking-tight">
                    {heading}
                  </h3>
                  <div aria-hidden="true" className="relative shrink-0">
                    <Stamp className="h-[72px] w-[60px] rotate-6 drop-shadow-md transition-transform duration-300 group-hover/card:rotate-2" />
                    <Postmark className="absolute -left-12 top-6 h-12 w-24 -rotate-12 text-[#1b2a4a]/30 dark:text-white/30" />
                  </div>
                </div>
                <p className="mt-3 max-w-[30ch] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {description}
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-6">
                  <motion.div
                    key={shake}
                    animate={shake && !reduceMotion ? { x: [0, -8, 7, -5, 3, 0] } : undefined}
                    transition={{ duration: 0.35 }}
                  >
                    <label htmlFor={inputId} className="sr-only">Email address</label>
                    <input
                      id={inputId}
                      type="email"
                      autoComplete="email"
                      value={email}
                      disabled={locked}
                      placeholder={placeholder}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      className={cn(
                        "h-12 w-full border-0 border-b-2 bg-transparent px-1 text-base outline-none transition-colors placeholder:text-slate-400",
                        error
                          ? "border-[#e0483e]"
                          : "border-slate-200 focus:border-[#2f62d9] dark:border-slate-700"
                      )}
                    />
                  </motion.div>
                  {error && (
                    <p id={errorId} role="alert" className="mt-2 text-xs font-medium text-[#c7362d] dark:text-[#ff8a80]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={locked}
                    className="group mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2f62d9] text-sm font-semibold text-white shadow-lg shadow-[#2f62d9]/30 transition hover:-translate-y-0.5 hover:bg-[#2553c2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f62d9] focus-visible:ring-offset-2 active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed dark:focus-visible:ring-offset-[#141c2e]"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending
                      </>
                    ) : (
                      <>
                        {buttonLabel}
                        <Send className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
                <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">{footnote}</p>
              </motion.div>
            ) : (
              <div role="status" className="flex flex-col items-center text-center">
                <motion.div
                  initial={reduceMotion ? false : { scale: 2.2, rotate: -30, opacity: 0 }}
                  animate={{ scale: 1, rotate: -10, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 18 }}
                  className="text-[#e0483e]"
                >
                  <Postmark className="h-24 w-48" />
                </motion.div>
                <h3 className="mt-5 font-serif text-2xl font-semibold">Your postcard is on its way</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  You’re subscribed as <strong className="break-all">{email.trim()}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("");
                    setStatus("idle");
                  }}
                  className="mt-6 rounded-md text-sm font-medium text-[#2f62d9] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2f62d9] dark:text-[#8fb0ff]"
                >
                  Subscribe another email
                </button>
              </div>
            )}
          </div>
        </div>

        {flight && status === "flying" && (
          <FlyingPostcard
            flight={flight}
            onDone={() => {
              setFlight(null);
              setStatus("success");
            }}
          />
        )}
      </div>
    );
  }
);

PostcardNewsletter.displayName = "PostcardNewsletter";

export default PostcardNewsletter;