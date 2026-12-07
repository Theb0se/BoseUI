import type { LoadedPost, CrosspostRecord } from "./shared";

export interface DevToArticlePayload {
  article: {
    title: string;
    body_markdown: string;
    published: boolean;
    canonical_url: string;
    tags: string[];
    description: string;
  };
}

export function buildDevToPayload(
  post: LoadedPost,
  published = false
): DevToArticlePayload {
  return {
    article: {
      title: post.title,
      body_markdown: post.markdown,
      published,
      canonical_url: post.canonicalUrl,
      tags: post.tags.slice(0, 4),
      description: post.summary.slice(0, 155),
    },
  };
}

export async function publishToDevTo(
  post: LoadedPost,
  apiKey: string,
  options: { published?: boolean; existingId?: string; fetchFn?: typeof fetch } = {}
): Promise<CrosspostRecord> {
  const { published = false, existingId, fetchFn = fetch } = options;
  const payload = buildDevToPayload(post, published);
  const url = existingId
    ? `https://dev.to/api/articles/${encodeURIComponent(existingId)}`
    : "https://dev.to/api/articles";
  const method = existingId ? "PUT" : "POST";

  const res = await fetchFn(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      accept: "application/vnd.forem.api-v1+json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`dev.to API ${method} failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { id: number; url: string };
  return {
    platform: "devto",
    remoteId: String(data.id),
    remoteUrl: data.url,
    status: published ? "published" : "draft",
    date: new Date().toISOString().slice(0, 10),
  };
}
