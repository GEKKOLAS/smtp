import { z } from "zod";

/*
 * GIPHY is called straight from the browser. Their rules forbid proxying calls, caching
 * responses, storing copies of the media and changing the media URLs, so a GIF never becomes
 * one of our assets: the email points at GIPHY's own URL (docs/spec/15-landing-and-giphy.md).
 */

const API = "https://api.giphy.com/v1/gifs";
const API_KEY = process.env.NEXT_PUBLIC_GIPHY_API_KEY?.trim() ?? "";

export const giphyEnabled = API_KEY.length > 0;
/** Without a key the feature is hidden, except in development, where the dialog explains the setup. */
export const giphyVisible = giphyEnabled || process.env.NODE_ENV === "development";

export const GIPHY_PAGE_SIZE = 24;
/** Longest search GIPHY accepts. */
export const GIPHY_MAX_QUERY = 50;
/** Content width of a typical 600px email, and the widest we place a GIF. */
const MAX_WIDTH = 480;

const number = z.coerce.number().catch(0);
const rendition = z.object({ url: z.string(), width: number, height: number, size: number }).partial();

const gifSchema = z.object({
  id: z.string(),
  title: z.string().catch(""),
  alt_text: z.string().nullish(),
  images: z
    .object({
      fixed_width: rendition,
      fixed_width_still: rendition,
      downsized: rendition,
      downsized_medium: rendition,
    })
    .partial(),
  analytics: z
    .object({ onload: z.object({ url: z.string() }), onclick: z.object({ url: z.string() }) })
    .partial()
    .nullish(),
});

const responseSchema = z.object({
  data: z.array(gifSchema),
  pagination: z.object({ offset: z.number(), count: z.number(), total_count: z.number().optional() }),
});

export interface Gif {
  id: string;
  alt: string;
  thumb: { url: string; still: string };
  /** The copy that goes in the email: at most 2 MB, so it loads in the inbox. */
  email: { url: string; width: number; bytes: number };
  onload?: string;
  onclick?: string;
}

export interface GifPage {
  gifs: Gif[];
  nextOffset: number | undefined;
}

export function parseGifPage(json: unknown): GifPage {
  const { data, pagination } = responseSchema.parse(json);
  const gifs = data.flatMap((g): Gif[] => {
    const { fixed_width: thumb, fixed_width_still: still, downsized, downsized_medium: medium } = g.images;
    const email = [downsized, medium, thumb].find((r) => r?.url);
    if (!thumb?.url || !email?.url) return [];
    return [
      {
        id: g.id,
        alt: (g.alt_text || g.title || "Animated GIF").trim(),
        thumb: { url: thumb.url, still: still?.url ?? thumb.url },
        email: { url: email.url, width: email.width ?? 0, bytes: email.size ?? 0 },
        onload: g.analytics?.onload?.url,
        onclick: g.analytics?.onclick?.url,
      },
    ];
  });
  const end = pagination.offset + pagination.count;
  const hasMore = pagination.count > 0 && (pagination.total_count === undefined || end < pagination.total_count);
  return { gifs, nextOffset: hasMore ? end : undefined };
}

export class GiphyError extends Error {}

/** Trending GIFs when the query is empty, search results otherwise. Rated G: these go to clients. */
export async function findGifs(query: string, offset: number, signal?: AbortSignal): Promise<GifPage> {
  const q = query.trim().slice(0, GIPHY_MAX_QUERY);
  const params = new URLSearchParams({
    api_key: API_KEY,
    limit: String(GIPHY_PAGE_SIZE),
    offset: String(offset),
    rating: "g",
  });
  if (q) {
    params.set("q", q);
    params.set("lang", navigator.language.slice(0, 2).toLowerCase());
  }

  let response: Response;
  try {
    response = await fetch(`${API}/${q ? "search" : "trending"}?${params}`, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new GiphyError("GIPHY can't be reached. Check your connection or ad blocker, then try again.");
  }
  if (response.status === 401 || response.status === 403) {
    throw new GiphyError("GIPHY rejected the API key. Check NEXT_PUBLIC_GIPHY_API_KEY.");
  }
  if (response.status === 429) {
    throw new GiphyError("The hourly GIPHY limit is used up. Try again in a while.");
  }
  if (!response.ok) throw new GiphyError("GIPHY isn't answering right now. Try again in a moment.");
  return parseGifPage(await response.json());
}

/** A random id for GIPHY's view and click counts. It says nothing about who the user is. */
function anonymousId(): string {
  const key = "mth-giphy-id";
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return "anonymous";
  }
}

/** Reports a view or click to GIPHY, as they ask integrations to. Never blocks the UI. */
export function registerGiphyAction(url: string | undefined) {
  if (!url) return;
  const target = `${url}${url.includes("?") ? "&" : "?"}customer_id=${anonymousId()}&ts=${Date.now()}`;
  void fetch(target, { mode: "no-cors", keepalive: true }).catch(() => {});
}

/** Escapes a value for an attribute. Braces go too, so a title can't turn into a {{variable}}. */
function attribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[{}]/g, "");
}

export interface PlacedGif {
  url: string;
  width: number;
  alt: string;
}

const placedWidth = (gif: PlacedGif) => Math.min(gif.width || MAX_WIDTH, MAX_WIDTH);

export function gifToMjml(gif: PlacedGif): string {
  return `<mj-image src="${attribute(gif.url)}" alt="${attribute(gif.alt)}" width="${placedWidth(gif)}px" align="center" />`;
}

export function gifToMjmlSection(gif: PlacedGif): string {
  return `<mj-section><mj-column>${gifToMjml(gif)}</mj-column></mj-section>`;
}

function gifToHtml(gif: PlacedGif): string {
  return (
    `<div style="text-align:center;padding:16px 0">` +
    `<img src="${attribute(gif.url)}" alt="${attribute(gif.alt)}" width="${placedWidth(gif)}" ` +
    `style="max-width:100%;height:auto;border:0"></div>`
  );
}

/** Adds the GIF as the last thing in the email's source. */
export function appendGif(source: string, gif: PlacedGif, kind: "mjml" | "html"): string {
  const closing = kind === "html" ? /<\/body\s*>/i : /<\/mj-body\s*>/i;
  const block = kind === "html" ? gifToHtml(gif) : gifToMjmlSection(gif);
  // Replacer functions, so a "$" in a URL or alt text is never read as a pattern.
  if (closing.test(source)) return source.replace(closing, (end) => `${block}\n${end}`);
  if (kind === "html") return `${source}\n${block}`;
  if (/<mj-body[^>]*\/>/i.test(source)) {
    return source.replace(/<mj-body([^>]*)\/>/i, (_, attrs: string) => `<mj-body${attrs}>${block}</mj-body>`);
  }
  return source;
}
