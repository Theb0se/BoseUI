import fs from "node:fs";
import path from "node:path";
import { SITE_CONFIG } from "../../src/config/site";
import { BLOG_POSTS, getBlogPost } from "../../src/lib/blog";

export interface LoadedPost {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  date: string;
  markdown: string;
  canonicalUrl: string;
}

export interface CrosspostRecord {
  platform: "devto" | "hashnode";
  remoteId: string;
  remoteUrl: string;
  status: "draft" | "published" | "manual";
  date: string;
}

export interface CrosspostState {
  posts: Record<string, Partial<Record<"devto" | "hashnode", CrosspostRecord>>>;
}

export const STATE_FILE_PATH = path.join(process.cwd(), "crosspost", "state.json");
export const OUT_DIR_PATH = path.join(process.cwd(), "crosspost", "out");

export function loadState(statePath = STATE_FILE_PATH): CrosspostState {
  try {
    const raw = fs.readFileSync(statePath, "utf-8");
    const parsed = JSON.parse(raw) as CrosspostState;
    return parsed?.posts ? parsed : { posts: {} };
  } catch {
    return { posts: {} };
  }
}

export function saveState(state: CrosspostState, statePath = STATE_FILE_PATH): void {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf-8");
}

export function normalizeTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 30);
}

export function normalizeTags(tags: string[], max = 4): string[] {
  const out: string[] = [];
  for (const t of tags) {
    const clean = normalizeTag(t);
    if (clean && !out.includes(clean)) out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

export function htmlToMarkdown(html: string): string {
  let md = html;

  // Code blocks <pre><code class="language-tsx">...</code></pre>
  md = md.replace(
    /<pre[^>]*>\s*<code(?:\s+class=["'][^"']*language-([a-z0-9_-]+)[^"']*["'])?[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi,
    (_m, lang, code) => `\n\`\`\`${lang || "tsx"}\n${code.trim()}\n\`\`\`\n`
  );

  // Headings
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n");
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n");

  // Blockquotes & lists
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, inner) => {
    const clean = inner.replace(/<[^>]+>/g, "").trim();
    return `\n> ${clean}\n`;
  });
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n");
  md = md.replace(/<\/?(?:ul|ol)[^>]*>/gi, "\n");

  // Links & images
  md = md.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  md = md.replace(/<img[^>]+src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, "![$2]($1)");
  md = md.replace(/<img[^>]+src=["']([^"']+)["'][^>]*\/?>/gi, "![]($1)");

  // Inline formatting & paragraphs
  md = md.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, "**$1**");
  md = md.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, "*$1*");
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`");
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, "\n$1\n");
  md = md.replace(/<br\s*\/?>/gi, "\n");

  // Fail clearly on unknown PascalCase JSX components
  const customTagMatch = /<([A-Z][A-Za-z0-9]*)[\s/>]/.exec(md);
  if (customTagMatch) {
    throw new Error(
      `Unsupported custom component <${customTagMatch[1]}> found in post body. Convert it to plain Markdown or a link to the live demo first.`
    );
  }

  // Strip remaining standard HTML tags
  md = md.replace(/<[^>]+>/g, "");
  md = md
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  return md.replace(/\n{3,}/g, "\n\n").trim();
}

export function buildCanonicalUrl(slug: string): string {
  return `${SITE_CONFIG.url}/blog/${slug}`;
}

export function loadPost(slug: string): LoadedPost {
  const post = getBlogPost(slug);
  if (!post) {
    throw new Error(`Blog post "${slug}" not found in src/lib/blog.ts.`);
  }
  return {
    slug: post.slug,
    title: post.title,
    summary: post.description,
    tags: normalizeTags(post.keywords || []),
    date: post.date,
    markdown: htmlToMarkdown(post.content),
    canonicalUrl: buildCanonicalUrl(post.slug),
  };
}

export function listAllPosts(): LoadedPost[] {
  return BLOG_POSTS.map((p) => loadPost(p.slug));
}

export function rewriteRelativeUrls(markdown: string, baseUrl = SITE_CONFIG.url): string {
  const origin = baseUrl.replace(/\/+$/, "");
  // Markdown links & images: [text](/path) or ![alt](/path)
  return markdown.replace(
    /(!?\[[^\]]*\]\()(\/(?!\/)[^)\s]+)(\))/g,
    (_m, pre, relPath, post) => `${pre}${origin}${relPath}${post}`
  );
}

export function ensureCodeFenceLanguages(markdown: string): string {
  return markdown.replace(/```\s*\n/g, "```tsx\n");
}

export function preparePost(post: LoadedPost): LoadedPost {
  const withAbsoluteUrls = rewriteRelativeUrls(post.markdown, SITE_CONFIG.url);
  const withFences = ensureCodeFenceLanguages(withAbsoluteUrls);
  const footer = `\n\n---\n\nOriginally published at ${post.canonicalUrl}. Live demos and the full source are there.\n`;

  return {
    ...post,
    markdown: withFences.endsWith(footer.trim()) ? withFences : `${withFences}${footer}`,
  };
}

export interface PreflightOptions {
  minAgeHours?: number;
  allowUpdate?: boolean;
  fetchFn?: typeof fetch;
  nowMs?: number;
}

export async function runPreflight(
  post: LoadedPost,
  state: CrosspostState,
  platform: "devto" | "hashnode",
  options: PreflightOptions = {}
): Promise<{ ok: boolean; errors: string[] }> {
  const { minAgeHours = 24, allowUpdate = false, fetchFn = fetch, nowMs = Date.now() } = options;
  const errors: string[] = [];

  if (!post.canonicalUrl.startsWith(SITE_CONFIG.url)) {
    errors.push(`Canonical URL must belong to ${SITE_CONFIG.url}: ${post.canonicalUrl}`);
  }

  const existing = state.posts[post.slug]?.[platform];
  if (existing && !allowUpdate) {
    errors.push(
      `Post "${post.slug}" is already tracked for ${platform} (${existing.remoteUrl}). Pass --update to update it.`
    );
  }

  const publishedMs = Date.parse(post.date);
  if (Number.isFinite(publishedMs)) {
    const ageHours = (nowMs - publishedMs) / (1000 * 60 * 60);
    if (ageHours < minAgeHours) {
      errors.push(
        `Post "${post.slug}" is only ${ageHours.toFixed(1)}h old (minimum ${minAgeHours}h so canonical site indexes first).`
      );
    }
  }

  try {
    const res = await fetchFn(post.canonicalUrl);
    if (res.status !== 200) {
      errors.push(`Canonical URL ${post.canonicalUrl} returned HTTP ${res.status} (expected 200).`);
    } else {
      const html = await res.text();
      const decoded = html.replace(/&amp;/g, "&");
      if (!decoded.includes(post.title)) {
        errors.push(`Canonical URL ${post.canonicalUrl} HTML does not contain post title "${post.title}".`);
      }
    }
  } catch (err) {
    errors.push(`Failed to fetch canonical URL ${post.canonicalUrl}: ${String(err)}`);
  }

  return { ok: errors.length === 0, errors };
}
