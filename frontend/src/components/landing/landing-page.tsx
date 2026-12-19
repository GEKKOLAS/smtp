import { GradientBackdrop } from "@/components/app/gradient-backdrop";
import { LogoMark } from "@/components/app/logo-mark";
import { LetterDemo } from "@/components/landing/letter-demo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { giphyEnabled } from "@/lib/giphy";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import editorDark from "../../../public/landing/editor-dark.png";
import editorLight from "../../../public/landing/editor-light.png";

const WRAP = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
const H2 =
  "max-w-[18ch] font-heading text-4xl leading-[1.05] font-bold tracking-[-0.035em] text-balance sm:text-5xl dark:font-semibold";

export function LandingPage() {
  return (
    <div className="relative flex-1">
      <GradientBackdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className={cn(WRAP, "flex h-18 items-center justify-between gap-3")}>
        <LogoMark className="max-sm:[&>span:last-child]:sr-only" />
        <nav aria-label="Account" className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild variant="gradient">
            <Link href="/register">Create account</Link>
          </Button>
        </nav>
      </header>

      <main id="main">
        <section
          className={cn(WRAP, "grid grid-cols-[minmax(0,1fr)] items-center gap-14 pt-10 pb-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-14")}
        >
          <div>
            <h1 className="max-w-[11ch] font-heading text-[clamp(3rem,7.2vw,5.75rem)] leading-[0.95] font-bold tracking-[-0.05em] dark:font-semibold">
              Design the email once. Send it as yourself.
            </h1>
            <p className="mt-7 max-w-[46ch] text-lg leading-relaxed">
              Build a template, fill in the names, and send it from your own Gmail or Outlook address. Replies come back
              to your inbox, where you can answer them with another template.
            </p>
            <Button asChild variant="gradient" className="mt-8 h-12 px-5 text-base">
              <Link href="/register">Create your account</Link>
            </Button>
          </div>
          <LetterDemo />
        </section>

        <section className="border-y-2 bg-card py-24 dark:border-y">
          <div className={WRAP}>
            <h2 className={H2}>See it the way they&apos;ll see it</h2>
            <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
              Check the phone and desktop widths, and how a dark inbox recolors your design. Every save is a version, so you can
              compare two and go back.
            </p>
            <div className="mt-12 overflow-hidden rounded-xl shadow-hard-lg ring-2 ring-border dark:shadow-none dark:ring-1">
              <Image src={editorLight} alt={EDITOR_ALT} sizes="(min-width: 76rem) 72rem, 100vw" className="dark:hidden" />
              <Image src={editorDark} alt={EDITOR_ALT} sizes="(min-width: 76rem) 72rem, 100vw" className="hidden dark:block" />
            </div>
          </div>
        </section>

        <section className={cn(WRAP, "py-24")}>
          <h2 className={H2}>One button, made three ways</h2>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
            Drag it, write it or ask for it. You can change your mind halfway through, because all three edit the same
            template.
          </p>
          <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
            <Way title="Drag it" text="Drop blocks on the page and edit the words in place.">
              <span className="relative rounded bg-[#f59e0b] px-5 py-3 font-bold text-[#3b2314] outline-2 outline-offset-4 outline-brand">
                Save my bag
                {["-top-2 -left-2", "-top-2 -right-2", "-bottom-2 -left-2", "-right-2 -bottom-2"].map((corner) => (
                  <span key={corner} className={cn("absolute size-2 border-2 border-brand bg-card", corner)} />
                ))}
              </span>
            </Way>
            <Way title="Write it" text="Edit the MJML or HTML source, with the preview one tab away.">
              <pre className="w-full overflow-x-auto font-mono text-[13px] leading-relaxed">
                {`<mj-button
  background-color="#f59e0b"
  color="#3b2314"
  href="{{ctaUrl}}">
  Save my bag
</mj-button>`}
              </pre>
            </Way>
            <Way title="Ask for it" text="Describe the change and the AI edits the template you already have.">
              <p className="max-w-[24ch] rounded-2xl rounded-br-none bg-foreground px-4 py-3 leading-snug text-background">
                Make the button amber and have it say &ldquo;Save my bag&rdquo;
              </p>
            </Way>
          </div>
        </section>

        <section className="bg-sidebar py-24 text-sidebar-foreground dark:border-y">
          <div className={WRAP}>
            <h2 className={H2}>Numbers you can believe</h2>
            <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
              <Ledger
                title="What we tell you"
                items={[
                  ["Accepted", "Gmail or Outlook took the message. We don't call that delivered."],
                  ["Bounced", "Read from the delivery reports that land in your mailbox."],
                  ["Clicked", "Counted by person, when you turn tracking on for that send."],
                ]}
              />
              <Ledger
                title="What we leave out"
                items={[
                  ["Opens", "Apple Mail and Gmail load images on their own, so an open rate would be a guess."],
                  ["Robot clicks", "Security scanners follow links too. We label those clicks and don't count them."],
                  ["Unsubscribe links", "They're never tracked or rewritten."],
                ]}
              />
            </div>
          </div>
        </section>

        <section className={cn(WRAP, "grid gap-12 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20")}>
          <div>
            <h2 className={H2}>What you give us access to</h2>
            <p className="mt-5 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
              You connect your mailbox on Google&apos;s or Microsoft&apos;s own page, and you can disconnect it whenever you
              like.
            </p>
          </div>
          <dl className="divide-y-2 border-y-2 dark:divide-y dark:border-y">
            <Access name="Sending mail as you" status="Needed">
              It&apos;s how your emails come from your real address.
            </Access>
            <Access name="Reading your inbox" status="Your choice">
              Used to answer replies here and to spot bounces. Say no and everything else still works.
            </Access>
            <Access name="Your email password" status="Never">
              We don&apos;t ask for it and never see it.
            </Access>
          </dl>
        </section>

        <section className="border-t-2 bg-card py-24 dark:border-t">
          <div className={WRAP}>
            <h2 className={H2}>Also in the box</h2>
            <dl className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              <Extra name="Brand kits">Save your colors, fonts, logo and voice once. New blocks and AI drafts follow them.</Extra>
              <Extra name="Scheduled sends">Pick a time, for up to 50 people per send. Hiccups are retried for you.</Extra>
              <Extra name="Copy suggestions">Rewrite a subject or a paragraph in another tone, without losing your variables.</Extra>
              {giphyEnabled && <Extra name="GIFs">Search GIPHY from the editor and drop one into the email.</Extra>}
              <Extra name="Image library">Upload your images once and use them in any template.</Extra>
              <Extra name="On your phone">Read replies, answer with a template and follow every send from the browser.</Extra>
              {!giphyEnabled && <Extra name="API keys">Send a template from your own scripts and automations.</Extra>}
            </dl>
          </div>
        </section>

        <section className="airmail p-3">
          <div className="bg-background">
            <div className={cn(WRAP, "flex flex-col items-start justify-between gap-8 py-20 lg:flex-row lg:items-end")}>
              <h2 className={cn(H2, "sm:text-6xl")}>Write the first one today</h2>
              <Button asChild variant="gradient" className="h-12 px-5 text-base">
                <Link href="/register">Create your account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className={cn(WRAP, "flex flex-wrap items-center justify-between gap-4 py-8")}>
        <LogoMark />
        <nav aria-label="Footer" className="flex gap-5 text-sm">
          <Link className="underline-offset-4 hover:underline" href="/login">
            Sign in
          </Link>
          <Link className="underline-offset-4 hover:underline" href="/register">
            Create account
          </Link>
        </nav>
      </footer>
    </div>
  );
}

const EDITOR_ALT =
  "The template editor: a coffee launch email on the canvas, its subject line as an inbox shows it, and the variables to fill in.";

/** The example is decorative (the text says it all), so assistive tech skips it. */
function Way({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div>
      <div aria-hidden className="flex h-56 items-center justify-center rounded-xl border-2 bg-card p-6 dark:border">
        {children}
      </div>
      <h3 className="mt-5 text-xl font-bold dark:font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-[38ch] leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function Ledger({ title, items }: { title: string; items: [name: string, text: string][] }) {
  return (
    <div>
      <h3 className="text-xl font-bold text-sidebar-primary dark:font-semibold">{title}</h3>
      <dl className="mt-4 divide-y divide-sidebar-foreground/20 border-t border-sidebar-foreground/20">
        {items.map(([name, text]) => (
          <div key={name} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="font-bold dark:font-semibold">{name}</dt>
            <dd className="leading-relaxed text-sidebar-foreground/75">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Access({ name, status, children }: { name: string; status: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 py-6 sm:grid-cols-[1fr_auto]">
      <dt className="text-xl font-bold dark:font-semibold">{name}</dt>
      <dd className="font-semibold sm:text-right">{status}</dd>
      <dd className="max-w-[52ch] leading-relaxed text-muted-foreground sm:col-span-2">{children}</dd>
    </div>
  );
}

function Extra({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-lg font-bold dark:font-semibold">{name}</dt>
      <dd className="mt-1 max-w-[38ch] leading-relaxed text-muted-foreground">{children}</dd>
    </div>
  );
}
