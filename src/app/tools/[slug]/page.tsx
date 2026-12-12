import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { TOOLS_REGISTRY, getToolBySlug } from "@/tools-lib/registry";
import { HTTP_STATUS_CODES } from "@/tools-lib/http-status-codes/logic";
import { ToolRenderer } from "@/tools-lib/tool-loader";
import { ToolExampleButton } from "@/components/tools/ToolExampleButton";
import { buildMetadata } from "@/lib/seo";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
} from "@/lib/schema";

export const dynamicParams = true;

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }> | { slug: string };
}): Promise<Metadata> {
  const { slug } = await Promise.resolve(context.params);
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool Not Found",
    };
  }

  return buildMetadata({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: `/tools/${tool.slug}`,
    keywords: [
      ...tool.keywords,
      ...tool.tags,
      tool.category,
      "browser developer tool",
      "client-side tool",
    ],
  });
}

export default async function ToolDetailPage(context: {
  params: Promise<{ slug: string }> | { slug: string };
}) {
  const { slug } = await Promise.resolve(context.params);
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }
  if (slug !== tool.slug) {
    permanentRedirect(`/tools/${tool.slug}`);
  }

  const relatedTools = tool.related
    .map((relSlug) => getToolBySlug(relSlug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .slice(0, 6);

  const currentIndex = TOOLS_REGISTRY.findIndex((t) => t.slug === tool.slug);
  const prevTool = currentIndex > 0 ? TOOLS_REGISTRY[currentIndex - 1] : null;
  const nextTool =
    currentIndex < TOOLS_REGISTRY.length - 1
      ? TOOLS_REGISTRY[currentIndex + 1]
      : null;

  const jsonLd = [
    buildWebApplicationSchema({
      name: tool.name,
      description: tool.shortDescription,
      path: `/tools/${tool.slug}`,
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
      { name: tool.name, path: `/tools/${tool.slug}` },
    ]),
    buildFaqSchema(
      tool.faq.map((item) => ({
        question: item.q,
        answer: item.a,
      }))
    ),
  ];

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-8 lg:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb + Prev/Next */}
      <div className="flex items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
        >
          <Link
            href="/tools"
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            Tools
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-600" />
          <span className="text-neutral-500 dark:text-neutral-400">
            {tool.category}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-600" />
          <span className="font-medium text-neutral-950 dark:text-white">
            {tool.name}
          </span>
        </nav>

        <div className="flex items-center gap-1.5">
          {prevTool ? (
            <Link
              href={`/tools/${prevTool.slug}`}
              title={`Previous: ${prevTool.name}`}
              aria-label={`Previous: ${prevTool.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 shadow-2xs transition-colors hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-100 text-neutral-300 dark:border-neutral-900 dark:text-neutral-700">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
          )}

          {nextTool ? (
            <Link
              href={`/tools/${nextTool.slug}`}
              title={`Next: ${nextTool.name}`}
              aria-label={`Next: ${nextTool.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 shadow-2xs transition-colors hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-100 text-neutral-300 dark:border-neutral-900 dark:text-neutral-700">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>

      {/* Header: H1 + Plain Answer + Privacy */}
      <header className="mt-5 pb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
            {tool.name}
          </h1>
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            {tool.category}
          </span>
        </div>

        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-[15px]">
          {tool.shortDescription}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            <ShieldCheck className="h-3 w-3" />
            Runs in your browser. Nothing is uploaded.
          </span>
          {tool.dependencies.length > 0 && (
            <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
              Deps: {tool.dependencies.join(", ")}
            </span>
          )}
        </div>
      </header>

      {/* Client Tool Workspace */}
      <ToolRenderer slug={tool.slug} />

      {/* SEO Static Index per code for HTTP Status Codes */}
      {tool.slug === "http-status-codes" && (
        <section
          aria-labelledby="status-codes-directory-heading"
          className="mt-12 space-y-3"
        >
          <h2
            id="status-codes-directory-heading"
            className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
          >
            Complete IANA HTTP Status Code Index
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {HTTP_STATUS_CODES.map((entry) => (
              <article
                key={entry.code}
                id={String(entry.code)}
                className="scroll-mt-24 rounded-xl border border-neutral-200/90 bg-white p-4 dark:border-neutral-800 dark:bg-[#0A0A0A]"
              >
                <h3 className="font-mono text-xs font-semibold text-neutral-950 dark:text-white">
                  {entry.code} {entry.name} ({entry.rfc})
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {entry.meaning}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  <strong className="font-medium text-neutral-700 dark:text-neutral-300">
                    When to use:
                  </strong>{" "}
                  {entry.whenToUse}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Below the tool: How to use (3 steps) */}
      <section aria-labelledby="how-to-use-heading" className="mt-12 space-y-3">
        <h2
          id="how-to-use-heading"
          className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
        >
          How to use
        </h2>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tool.howToUse.map((step, index) => (
            <li
              key={index}
              className="rounded-2xl border border-neutral-200/90 bg-white p-4 dark:border-neutral-800 dark:bg-[#0A0A0A]"
            >
              <div className="font-mono text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
                Step {index + 1}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Examples */}
      {tool.examples.length > 0 && (
        <section aria-labelledby="examples-heading" className="mt-10 space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="examples-heading"
              className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              Examples
            </h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Click any example to load it above
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {tool.examples.map((ex) => (
              <ToolExampleButton
                key={ex.label}
                slug={tool.slug}
                example={ex}
              />
            ))}
          </div>
        </section>
      )}

      {/* FAQ (visible questions matching FAQPage JSON-LD) */}
      <section aria-labelledby="faq-heading" className="mt-10 space-y-3">
        <h2
          id="faq-heading"
          className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-neutral-200/80 rounded-2xl border border-neutral-200/90 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-[#0A0A0A]">
          {tool.faq.map((item) => (
            <div key={item.q} className="p-4 sm:p-5">
              <h3 className="text-xs font-semibold text-neutral-950 dark:text-white sm:text-sm">
                {item.q}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section aria-labelledby="related-tools-heading" className="mt-10 space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="related-tools-heading"
              className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              Related tools
            </h2>
            <Link
              href="/tools"
              className="text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              All tools →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/tools/${rel.slug}`}
                className="group rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-[#0A0A0A] dark:hover:border-neutral-600"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-950 group-hover:underline dark:text-white">
                    {rel.name}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {rel.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Quiet link to matching component / hook / docs */}
      {tool.relatedResource && (
        <div className="mt-8 flex items-center justify-between rounded-xl border border-neutral-200/80 bg-neutral-50/60 px-4 py-3 text-xs dark:border-neutral-800 dark:bg-neutral-950/60">
          <span className="text-neutral-500 dark:text-neutral-400">
            Building something similar in React?
          </span>
          <Link
            href={tool.relatedResource.href}
            className="inline-flex items-center gap-1 font-medium text-neutral-950 hover:underline dark:text-white"
          >
            <span>{tool.relatedResource.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
