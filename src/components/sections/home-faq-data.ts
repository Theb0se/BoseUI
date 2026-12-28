import { SITE_CONFIG } from "@/config/site";

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: HomeFaqItem[] = [
  {
    question: `What is ${SITE_CONFIG.name}?`,
    answer: `${SITE_CONFIG.name} is an open-source collection of animated React components and zero-dependency TypeScript hooks built with Framer Motion and Tailwind CSS. Every component ships as readable source code you copy into your own project.`,
  },
  {
    question: "Why copy the source instead of installing an npm package?",
    answer:
      "Owning the file means no library version lock-in, full TypeScript access, and straightforward edits when you need to change styles, layout, or spring physics—without fighting wrapper APIs or CSS overrides.",
  },
  {
    question: "Can I adjust the animation feel before copying?",
    answer:
      "Yes. Interactive previews expose spring parameters like stiffness, damping, and mass so you can test the feel live and adjust the props directly in your codebase.",
  },
  {
    question: "How do I install a component?",
    answer: `Run npx shadcn@latest add ${SITE_CONFIG.url}/r/<component>.json (or the pnpm/bun equivalent). The source file and its Tailwind styles are placed directly in your components directory.`,
  },
  {
    question: "Do the hooks add any dependencies?",
    answer:
      "No. Every hook in the hooks directory relies only on React and standard browser APIs with SSR guards, so you can drop in a single TypeScript file without extra packages.",
  },
  {
    question: "Does it respect reduced-motion preferences?",
    answer:
      "Yes. Animated components check Framer Motion's useReducedMotion() hook and fall back to static or instant transitions when a user prefers reduced motion.",
  },
  {
    question: `Does ${SITE_CONFIG.name} work with Next.js App Router?`,
    answer:
      "Yes. Components work with the Next.js 14+ App Router as client components alongside React Server Components, as well as Vite and other React setups.",
  },
  {
    question: `Is ${SITE_CONFIG.name} free for commercial projects?`,
    answer: `Yes. ${SITE_CONFIG.name} is MIT-licensed and free to use in personal, open-source, and commercial applications.`,
  },
];
