"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Send } from "lucide-react";
import { type FormEvent, useState } from "react";

// The two sample brands from the sign-in postcards, written out as whole emails.
const LETTERS = [
  {
    id: "roasters",
    tab: "Coffee launch",
    from: "Sunrise Roasters",
    subject: (name: string) => `${name}, launch week is here`,
    paper: "bg-[#fff7ed] text-[#3b2314]",
    band: "bg-[#3b2314] text-[#fff7ed]",
    button: "bg-[#f59e0b] text-[#3b2314]",
    headline: "Launch week is here",
    body: "The first bags of our new single origin leave the roaster on Monday. I kept one aside for you.",
    action: "Save my bag",
  },
  {
    id: "atelliers",
    tab: "Studio intro",
    from: "Atelliers",
    subject: (name: string) => `A few ideas for you, ${name}`,
    paper: "bg-[#0a1028] text-[#dfe5ff]",
    band: "bg-linear-to-br from-[#2a1f86] to-[#120e45] text-white",
    button: "bg-[#22d3ee] text-[#05050f]",
    headline: "Digital design with atmosphere",
    body: "We looked at your site and sketched three directions for it. Have a look and tell me which one feels like you.",
    action: "See the sketches",
  },
];

/** The product in one gesture: a name goes in, the letter changes, and it leaves with a postmark. */
export function LetterDemo() {
  const [name, setName] = useState("Alex");
  const [letterId, setLetterId] = useState(LETTERS[0].id);
  const [postmark, setPostmark] = useState<{ time: string; day: string } | null>(null);

  const letter = LETTERS.find((l) => l.id === letterId)!;
  const shown = name.trim() || "{{firstName}}";

  const send = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();
    setPostmark({
      time: now.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false }),
      day: now.toLocaleDateString("en", { day: "numeric", month: "short" }),
    });
  };

  return (
    <div className="relative mx-auto w-full max-w-[34rem]">
      <form onSubmit={send} className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-36 flex-1 space-y-1.5">
          <Label htmlFor="demo-name">Who is it for?</Label>
          <Input
            id="demo-name"
            value={name}
            maxLength={18}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              setPostmark(null);
            }}
            className="h-10 bg-card text-base"
          />
        </div>
        <fieldset className="flex rounded-lg border-2 bg-card p-0.5 dark:border dark:border-input">
          <legend className="sr-only">Template</legend>
          {LETTERS.map((l) => (
            <label
              key={l.id}
              className="flex h-8.5 cursor-pointer items-center rounded-md px-2.5 text-sm font-semibold has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring dark:font-medium"
            >
              <input
                type="radio"
                name="demo-letter"
                className="sr-only"
                checked={l.id === letterId}
                onChange={() => {
                  setLetterId(l.id);
                  setPostmark(null);
                }}
              />
              {l.tab}
            </label>
          ))}
        </fieldset>
      </form>

      {/* Airmail edge: the one ornament on the page. */}
      <div className="airmail rounded-xl p-2.5 shadow-hard-lg ring-2 ring-border dark:shadow-none dark:ring-1">
        <div className="overflow-hidden rounded-md bg-card">
          <div className="relative flex items-start justify-between gap-4 p-4 pb-5">
            <dl className="min-w-0 space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="w-14 shrink-0 text-muted-foreground">From</dt>
                <dd className="truncate">you@{letter.id}.example</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-14 shrink-0 text-muted-foreground">Subject</dt>
                <dd className="min-w-0 font-bold break-words dark:font-semibold">{letter.subject(shown)}</dd>
              </div>
            </dl>
            <div className="relative shrink-0 pl-9 sm:pl-24">
              <span
                aria-hidden
                className="flex h-16 w-13 rotate-2 items-center justify-center bg-primary font-heading text-3xl font-bold text-primary-foreground outline-2 outline-offset-[-5px] outline-primary-foreground outline-dashed"
              >
                {shown.startsWith("{") ? "?" : [...shown][0].toUpperCase()}
              </span>
              {postmark && <Postmark key={`${postmark.day}${postmark.time}`} {...postmark} />}
            </div>
          </div>

          <div className={cn("px-5 pb-7 sm:px-8", letter.paper)}>
            <div className={cn("-mx-5 px-5 py-9 text-center sm:-mx-8", letter.band)}>
              <p className="text-sm opacity-80">{letter.from}</p>
              <p className="mt-1 font-heading text-2xl leading-tight font-bold sm:text-3xl">{letter.headline}</p>
            </div>
            <p className="mt-6 font-semibold break-words">Hi {shown},</p>
            <p className="mt-2 leading-relaxed">{letter.body}</p>
            <span aria-hidden className={cn("mt-5 inline-block rounded px-4 py-2.5 text-sm font-bold", letter.button)}>
              {letter.action}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <Button type="button" variant="gradient" className="h-10 px-4" onClick={send}>
          <Send />
          Send it
        </Button>
        <p role="status" className="min-w-0 text-sm break-words text-muted-foreground">
          {postmark ? `Postmarked for ${shown}. It's a demo, so nothing left your browser.` : "Try it. This demo doesn't send anything."}
        </p>
      </div>
    </div>
  );
}

function Postmark({ time, day }: { time: string; day: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 150 84"
      className="postmark absolute top-6 right-10 w-28 max-w-none sm:-top-2 sm:right-9 sm:w-36 text-[#111111] dark:text-[#ededf3]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      {[22, 34, 46, 58].map((y) => (
        <path key={y} className="max-sm:hidden" d={`M2 ${y}q8 -7 16 0t16 0t16 0t16 0`} />
      ))}
      <circle cx="108" cy="42" r="38" />
      <circle cx="108" cy="42" r="31" strokeWidth="1.25" />
      <g fill="currentColor" stroke="none" textAnchor="middle" className="font-heading font-bold">
        <text x="108" y="34" fontSize="11">{day}</text>
        <text x="108" y="48" fontSize="14">Sent</text>
        <text x="108" y="61" fontSize="10">{time}</text>
      </g>
    </svg>
  );
}
