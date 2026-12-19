"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  findGifs,
  type Gif,
  GIPHY_MAX_QUERY,
  giphyEnabled,
  type PlacedGif,
  registerGiphyAction,
} from "@/lib/giphy";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ImagePlay, Search } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

function fileSize(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

/** Search GIPHY and place a GIF in the email. Render it only when `giphyVisible`. */
export function GiphyDialog({ onInsert }: { onInsert: (gif: PlacedGif) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <ImagePlay />
          Add a GIF
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[min(44rem,calc(100dvh-2rem))] flex-col overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add a GIF</DialogTitle>
          <DialogDescription>It loads from GIPHY when the email is opened, so it isn&apos;t an attachment.</DialogDescription>
        </DialogHeader>
        {giphyEnabled ? (
          <GifPicker
            onInsert={(gif) => {
              onInsert(gif);
              setOpen(false);
            }}
          />
        ) : (
          <div className="space-y-2 rounded-lg bg-muted p-4 leading-relaxed">
            <p className="font-semibold">GIPHY needs an API key</p>
            <p>
              Create one at{" "}
              <a
                className="text-link underline underline-offset-2"
                href="https://developers.giphy.com/dashboard/"
                target="_blank"
                rel="noreferrer"
              >
                developers.giphy.com
              </a>
              , put it in <code className="font-mono">frontend/.env.local</code> as{" "}
              <code className="font-mono">NEXT_PUBLIC_GIPHY_API_KEY</code>, and restart the dev server.
            </p>
            <p className="text-muted-foreground">You see this only in development. Without a key, users don&apos;t see the button.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function GifPicker({ onInsert }: { onInsert: (gif: PlacedGif) => void }) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Gif | null>(null);
  const [alt, setAlt] = useState("");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // New keys get 100 calls an hour, so wait for a pause in typing.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 500);
    return () => clearTimeout(timer);
  }, [text]);

  const results = useInfiniteQuery({
    queryKey: ["giphy", query],
    queryFn: ({ pageParam, signal }) => findGifs(query, pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page) => page.nextOffset,
    // GIPHY forbids caching responses: drop them as soon as they leave the screen.
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  // Trending shifts between pages, so the same GIF can come back twice.
  const gifs = [...new Map((results.data?.pages ?? []).flatMap((p) => p.gifs).map((g) => [g.id, g])).values()];

  const choose = (gif: Gif) => {
    setSelected(gif);
    setAlt(gif.alt);
    registerGiphyAction(gif.onclick);
  };

  return (
    <>
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(text.trim());
        }}
      >
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          type="search"
          aria-label="Search GIPHY"
          placeholder="Search GIPHY"
          maxLength={GIPHY_MAX_QUERY}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="pl-9"
        />
      </form>

      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 py-1" aria-busy={results.isFetching}>
        {results.isPending && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="status" aria-label="Loading GIFs">
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
            ))}
          </div>
        )}
        {results.isError && (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-lg bg-muted p-4">
            <p>{results.error.message}</p>
            <Button variant="outline" size="sm" onClick={() => results.refetch()}>
              Try again
            </Button>
          </div>
        )}
        {results.isSuccess && gifs.length === 0 && (
          <p className="rounded-lg bg-muted p-4">No GIFs for &ldquo;{query}&rdquo;. Try a simpler word, like &ldquo;thanks&rdquo;.</p>
        )}
        {gifs.length > 0 && (
          <>
            {/* Row order is GIPHY's order; their rules forbid rearranging results. */}
            <ul aria-label={query ? `GIFs for ${query}` : "Trending GIFs"} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {gifs.map((gif) => (
                <li key={gif.id}>
                  <button
                    type="button"
                    aria-pressed={selected?.id === gif.id}
                    aria-label={gif.alt}
                    onClick={() => choose(gif)}
                    className="block aspect-[4/3] w-full overflow-hidden rounded-md bg-muted outline-offset-2 outline-ring focus-visible:outline-3 aria-pressed:ring-4 aria-pressed:ring-brand"
                  >
                    {/* GIPHY's URL as it came: next/image would proxy and rewrite it. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={reducedMotion ? gif.thumb.still : gif.thumb.url}
                      alt=""
                      loading="lazy"
                      onLoad={() => registerGiphyAction(gif.onload)}
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
            {results.hasNextPage && (
              <Button
                variant="outline"
                className="mt-3 w-full"
                disabled={results.isFetchingNextPage}
                onClick={() => results.fetchNextPage()}
              >
                {results.isFetchingNextPage ? "Loading…" : "Show more"}
              </Button>
            )}
          </>
        )}
      </div>

      {selected && (
        <form
          className="space-y-2 border-t-2 pt-3 dark:border-t"
          onSubmit={(e) => {
            e.preventDefault();
            onInsert({ url: selected.email.url, width: selected.email.width, alt: alt.trim() });
          }}
        >
          <Label htmlFor="gif-alt">Description, for people who can&apos;t see it</Label>
          <div className="flex gap-2">
            <Input id="gif-alt" value={alt} maxLength={200} onChange={(e) => setAlt(e.target.value)} />
            <Button type="submit" variant="gradient">
              Add GIF
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {selected.email.bytes > 0 && `${fileSize(selected.email.bytes)}. `}
            Some versions of Outlook for Windows show only the first frame.
          </p>
        </form>
      )}

      <div className="shrink-0">
        <Image src="/giphy/powered-by-light.png" alt="Powered by GIPHY" width={641} height={136} className="h-auto w-32 rounded-sm dark:hidden" />
        <Image src="/giphy/powered-by-dark.png" alt="Powered by GIPHY" width={641} height={85} className="hidden h-auto w-40 dark:block" />
      </div>
    </>
  );
}
