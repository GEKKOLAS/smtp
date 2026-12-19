import { afterEach, describe, expect, it, vi } from "vitest";
import { appendGif, findGifs, gifToMjml, parseGifPage } from "@/lib/giphy";

const URL_WITH_QUERY = "https://media1.giphy.com/media/v1.abc/x1/giphy-downsized.gif?cid=1&ep=v1_gifs&rid=g.gif&ct=g";

const gif = (over: object = {}) => ({
  id: "x1",
  title: "Happy Dance GIF",
  alt_text: "A dog dancing",
  images: {
    fixed_width: { url: "https://media1.giphy.com/200w.gif", width: "200", height: "150", size: "90000" },
    fixed_width_still: { url: "https://media1.giphy.com/200w_s.gif" },
    downsized: { url: URL_WITH_QUERY, width: "640", height: "480", size: "1500000" },
  },
  ...over,
});
const page = (data: unknown[], pagination: object = { offset: 0, count: data.length, total_count: 90 }) => ({
  data,
  pagination,
});
const placed = { url: URL_WITH_QUERY, width: 640, alt: "A dog" };

describe("parseGifPage", () => {
  it("puts the size-capped copy in the email, with GIPHY's URL untouched", () => {
    const { gifs } = parseGifPage(page([gif()]));
    expect(gifs[0].email).toEqual({ url: URL_WITH_QUERY, width: 640, bytes: 1_500_000 });
    expect(gifs[0].alt).toBe("A dog dancing");
  });

  it("falls back when a rendition is missing, and skips GIFs with nothing to show", () => {
    const { gifs } = parseGifPage(
      page([
        gif({ id: "a", alt_text: "", images: { fixed_width: { url: "t", width: "200" }, downsized: { url: "" } } }),
        gif({ id: "b", images: {} }),
      ]),
    );
    expect(gifs.map((g) => [g.id, g.alt, g.email.url])).toEqual([["a", "Happy Dance GIF", "t"]]);
  });

  it("pages until the total, and stops on an empty page", () => {
    expect(parseGifPage(page([gif()], { offset: 24, count: 24, total_count: 90 })).nextOffset).toBe(48);
    expect(parseGifPage(page([gif()], { offset: 72, count: 18, total_count: 90 })).nextOffset).toBeUndefined();
    expect(parseGifPage(page([], { offset: 48, count: 0 })).nextOffset).toBeUndefined();
  });
});

describe("findGifs", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks for trending without a query and searches with one, always rated G", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () => Response.json(page([gif()])));
    vi.stubGlobal("fetch", fetchMock);
    await findGifs("  ", 0);
    await findGifs("thank you", 24);
    const [trending, search] = fetchMock.mock.calls.map(([url]) => new URL(url));
    expect(trending.pathname).toBe("/v1/gifs/trending");
    expect(search.pathname).toBe("/v1/gifs/search");
    expect(search.searchParams.get("q")).toBe("thank you");
    expect(search.searchParams.get("offset")).toBe("24");
    expect([trending, search].map((u) => u.searchParams.get("rating"))).toEqual(["g", "g"]);
  });

  it.each([
    [401, /API key/],
    [429, /limit/],
    [500, /isn't answering/],
  ])("explains a %i", async (status, message) => {
    vi.stubGlobal("fetch", async () => new Response("{}", { status }));
    await expect(findGifs("", 0)).rejects.toThrow(message);
  });
});

describe("placing a GIF", () => {
  it("escapes attributes, caps the width and never creates a variable", () => {
    const mjml = gifToMjml({ ...placed, alt: 'Say "hi" <now> {{firstName}}' });
    expect(mjml).toContain("cid=1&amp;ep=v1_gifs&amp;rid=g.gif&amp;ct=g");
    expect(mjml).toContain('alt="Say &quot;hi&quot; &lt;now&gt; firstName"');
    expect(mjml).toContain('width="480px"');
  });

  it("goes last inside the body of an MJML template", () => {
    const result = appendGif("<mjml><mj-body><mj-section></mj-section></mj-body></mjml>", placed, "mjml");
    expect(result).toMatch(/<\/mj-section><mj-section>.*<mj-image.*<\/mj-section>\n<\/mj-body><\/mjml>$/);
  });

  it("goes inside <body> in HTML, or at the end of a fragment", () => {
    expect(appendGif("<html><body><p>Hi</p></body></html>", placed, "html")).toMatch(/<img.*<\/div>\n<\/body>/);
    expect(appendGif("<p>Hi</p>", placed, "html")).toMatch(/^<p>Hi<\/p>\n<div.*<\/div>$/);
  });

  it("keeps dollar signs literal", () => {
    expect(appendGif("<body></body>", { ...placed, alt: "$& $1" }, "html")).toContain('alt="$&amp; $1"');
  });
});
