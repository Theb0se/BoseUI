"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

export type Section = {
  /** Label shown in the pill when the nav is hovered. */
  name: string;
  /** Target element id (without `#`). */
  id: string;
};

export interface SectionNavProps {
  sections: Section[];
  /** Side of the screen the nav sits on, and the direction labels open toward. */
  position?: "left" | "right";
  /** Pixel offset for a sticky header. */
  offset?: number;
  /** Keep the URL hash in sync (no page jump). */
  updateHash?: boolean;
  className?: string;
}

/* ---------- Motion tokens: tweak these to change the feel ---------- */
const EASE_OUT = [0.22, 1, 0.36, 1] as const; // soft, premium ease-out
const GLIDE = { type: "spring", stiffness: 380, damping: 32, mass: 0.7 } as const;
const REVEAL = { type: "spring", stiffness: 320, damping: 26, mass: 0.6 } as const;
const MAGNIFY = { stiffness: 300, damping: 24, mass: 0.5 };
const LABEL_STAGGER = 0.028;

/* ---------- Single item ---------- */
interface ItemProps {
  section: Section;
  index: number;
  total: number;
  isActive: boolean;
  isExpanded: boolean;
  position: "left" | "right";
  mouseY: MotionValue<number>;
  reduceMotion: boolean;
  layoutId: string;
  onSelect: (e: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
}

function SectionNavItem({
  section,
  index,
  total,
  isActive,
  isExpanded,
  position,
  mouseY,
  reduceMotion,
  layoutId,
  onSelect,
}: ItemProps) {
  const ref = useRef<HTMLLIElement>(null);
  const isRight = position === "right";
  const dir = isRight ? 1 : -1;

  // Distance between the cursor and this item's centre (dock-style magnify)
  const distance = useTransform(mouseY, (y) => {
    if (y < 0 || reduceMotion || !ref.current) return 9999;
    const r = ref.current.getBoundingClientRect();
    return Math.abs(y - (r.top + r.height / 2));
  });

  const dashBoost = useSpring(
    useTransform(distance, [0, 42, 96], [12, 5, 0]),
    MAGNIFY
  );
  const dashWidth = useTransform(dashBoost, (b) => 14 + b);
  const labelScale = useSpring(
    useTransform(distance, [0, 48, 110], [1.07, 1.03, 1]),
    MAGNIFY
  );

  // Label reveal: slide + blur + scale, staggered top → bottom (reverse on exit)
  const labelVariants: Variants = {
    hidden: {
      opacity: 0,
      x: reduceMotion ? 0 : 12 * dir,
      scale: reduceMotion ? 1 : 0.9,
      filter: reduceMotion ? "blur(0px)" : "blur(6px)",
      transition: {
        duration: 0.2,
        ease: [0.4, 0, 1, 1],
        delay: reduceMotion ? 0 : (total - 1 - index) * 0.014,
      },
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: reduceMotion
        ? { duration: 0.15 }
        : { ...REVEAL, delay: index * LABEL_STAGGER },
    },
  };

  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, x: reduceMotion ? 0 : 10 * dir }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: reduceMotion ? 0.2 : 0.7,
        ease: EASE_OUT,
        delay: 0.15 + index * 0.05,
      }}
      className="relative"
    >
      <a
        href={`#${section.id}`}
        aria-current={isActive ? "true" : undefined}
        aria-label={section.name}
        onClick={(e) => onSelect(e, section.id)}
        className={cn(
          "group relative flex h-7 w-10 items-center rounded-full outline-none",
          isRight ? "justify-end" : "justify-start",
          "focus-visible:ring-2 focus-visible:ring-amber-600/70 dark:focus-visible:ring-amber-400/70"
        )}
      >
        {/* Label (absolute, so it never shifts layout or blocks the page when hidden) */}
        <span
          className={cn(
            "absolute inset-y-0 flex items-center",
            isRight ? "right-full pr-3" : "left-full pl-3",
            isExpanded ? "pointer-events-auto" : "pointer-events-none"
          )}
        >
          <motion.span
            style={{
              scale: reduceMotion ? 1 : labelScale,
              transformOrigin: isRight ? "right center" : "left center",
            }}
            className="block"
          >
            <motion.span
              variants={labelVariants}
              className={cn(
                "block whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] leading-none tracking-tight",
                "ring-1 ring-black/[0.06] backdrop-blur-xl dark:ring-white/10",
                "shadow-[0_6px_20px_-8px_rgba(70,45,20,0.28)]",
                "transition-[color,background-color] duration-200",
                isActive
                  ? "bg-white font-medium text-stone-900 dark:bg-stone-800 dark:text-stone-50"
                  : "bg-white/70 text-stone-500 group-hover:bg-white group-hover:text-stone-900 dark:bg-stone-900/70 dark:text-stone-400 dark:group-hover:bg-stone-800 dark:group-hover:text-stone-50"
              )}
            >
              {section.name}
            </motion.span>
          </motion.span>
        </span>

        {/* Base dash (magnifies near cursor) */}
        <motion.span
          style={{ width: dashWidth }}
          animate={{ opacity: isActive ? 0 : 1 }}
          transition={{ duration: 0.25 }}
          className="block h-[2px] rounded-full bg-stone-300 transition-colors duration-200 dark:bg-stone-600 "
        />

        {/* Active dash: glides between items via shared layout */}
        {isActive && (
          <motion.span
            layoutId={layoutId}
            transition={reduceMotion ? { duration: 0.15 } : GLIDE}
            className={cn(
              "absolute h-[3px] w-8 rounded-full bg-amber-700 dark:bg-amber-400",
              "shadow-[0_0_10px_rgba(180,83,9,0.45)] dark:shadow-[0_0_10px_rgba(251,191,36,0.4)]",
              isRight ? "right-0" : "left-0"
            )}
          />
        )}
      </a>
    </motion.li>
  );
}

/* ---------- Nav ---------- */
export function SectionNav({
  sections: rawSections,
  position = "right",
  offset = 96,
  updateHash = true,
  className,
}: SectionNavProps) {
  const sections = React.useMemo(
    () => rawSections.map((s) => ({ ...s, id: s.id.replace(/^#+/, "") })),
    [rawSections]
  );
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const activeIdRef = useRef<string>(activeId);
  activeIdRef.current = activeId;
  const lockRef = useRef<number | null>(null); // pauses scroll-spy during click-scroll
  const reduceMotion = useReducedMotion() ?? false;
  const layoutId = `section-nav-dash-${useId().replace(/:/g, "")}`;
  const mouseY = useMotionValue(-1);

  const isRight = position === "right";
  const isExpanded = hovered || focused;

  const lockSpy = useCallback(() => {
    if (lockRef.current) window.clearTimeout(lockRef.current);
    lockRef.current = window.setTimeout(() => (lockRef.current = null), 800);
  }, []);

  const scrollToId = useCallback(
    (id: string, behavior: ScrollBehavior) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduceMotion ? "auto" : behavior,
      });
    },
    [offset, reduceMotion]
  );

  /* Scroll spy: the last section whose top has passed the reading line */
  useEffect(() => {
    if (!sections.length) return;
    let raf = 0;

    const compute = () => {
      raf = 0;
      if (lockRef.current) return;
      const line = offset + (window.innerHeight - offset) * 0.3;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      if (atBottom) current = sections[sections.length - 1].id;

      if (activeIdRef.current !== current) {
        activeIdRef.current = current;
        setActiveId(current);
        if (updateHash && window.location.hash !== `#${current}`) {
          window.history.replaceState(null, "", `#${current}`);
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [sections, offset, updateHash]);

  /* Honour #hash on first load */
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id || !sections.some((s) => s.id === id)) return;
    const raf = window.requestAnimationFrame(() => {
      setActiveId(id);
      lockSpy();
      scrollToId(id, "auto");
    });
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      if (lockRef.current) window.clearTimeout(lockRef.current);
    },
    []
  );

  const handleSelect = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      setActiveId(id);
      lockSpy();
      scrollToId(id, "smooth");
      if (updateHash) window.history.replaceState(null, "", `#${id}`);
    },
    [lockSpy, scrollToId, updateHash]
  );

  /* Variants on the wrapper propagate to every label + the rail */
  const wrapperVariants: Variants = { hidden: {}, visible: {} };
  const railVariants: Variants = {
    hidden: {
      opacity: 0,
      scaleY: reduceMotion ? 1 : 0.92,
      transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
    },
    visible: {
      opacity: 1,
      scaleY: 1,
      transition: reduceMotion ? { duration: 0.15 } : { ...REVEAL },
    },
  };

  if (!sections.length) return null;

  return (
    <nav
      ref={navRef}
      aria-label="Page sections"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        mouseY.set(-1);
      }}
      onPointerMove={(e) => mouseY.set(e.clientY)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!navRef.current?.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      className={cn(
        "fixed top-1/2 z-50 hidden -translate-y-1/2 select-none md:block",
        isRight ? "right-4" : "left-4",
        className
      )}
    >
      <motion.div
        variants={wrapperVariants}
        initial="hidden"
        animate={isExpanded ? "visible" : "hidden"}
        className="relative px-1 py-3"
      >
        {/* Frosted rail behind the dashes */}
        <motion.div
          variants={railVariants}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-md  bg-white/55 shadow-[0_8px_30px_-12px_rgba(70,45,20,0.35)] ring-1 ring-black/[0.05] backdrop-blur-xl dark:bg-stone-900/55 dark:ring-white/10"
        />

        <ul
          className={cn(
            "relative flex flex-col gap-0.5",
            isRight ? "items-end" : "items-start"
          )}
        >
          {sections.map((section, i) => (
            <SectionNavItem
              key={section.id}
              section={section}
              index={i}
              total={sections.length}
              isActive={activeId === section.id}
              isExpanded={isExpanded}
              position={position}
              mouseY={mouseY}
              reduceMotion={reduceMotion}
              layoutId={layoutId}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      </motion.div>
    </nav>
  );
}

export default SectionNav;