"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  Moon,
  Sun,
  Send,
  Smartphone,
  WandSparkles,
} from "lucide-react";
import s from "./landing.module.css";

const campaigns = [
  {
    name: "Invitation",
    prompt: "Invite guests to a spring exhibition",
    title: "In bloom",
    action: "Reserve a spot",
    color: "#ff86a2",
    symbol: "✿",
  },
  {
    name: "Launch",
    prompt: "Introduce a limited summer collection",
    title: "Summer drop",
    action: "See the collection",
    color: "#dcfa44",
    symbol: "✺",
  },
  {
    name: "Newsletter",
    prompt: "Share this month’s studio highlights",
    title: "Studio notes",
    action: "Read the issue",
    color: "#a2baff",
    symbol: "✦",
  },
];

const tour = [
  {
    name: "Visual editor",
    image: "template-editor-visual-light",
    detail: "Arrange blocks visually or work directly in MJML and HTML.",
  },
  {
    name: "Brand kit",
    image: "brand-light",
    detail: "Reuse your logo, fonts and colors across templates.",
  },
  {
    name: "Analytics",
    image: "analytics-dark",
    detail: "Compare clicks and bounces by day or template.",
  },
];

function Demo() {
  const [sample, setSample] = useState(campaigns[0]);
  const [mobile, setMobile] = useState(false);
  return (
    <section id="demo" className={s.demo}>
      <small>Interactive demo · Sample content</small>
      <h2>
        From prompt to <em>inbox.</em>
      </h2>
      <p>
        Choose a sample brief to preview a design. Sign up to generate your own
        with AI.
      </p>
      <div className={s.options}>
        {campaigns.map((item) => (
          <button
            key={item.name}
            aria-pressed={item === sample}
            onClick={() => setSample(item)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className={s.canvas}>
        <div className={s.toolbar}>
          <WandSparkles aria-hidden />
          {sample.prompt}
          <button aria-pressed={mobile} onClick={() => setMobile(!mobile)}>
            <Smartphone size={18} /> Mobile
          </button>
        </div>
        <article
          aria-live="polite"
          className={mobile ? s.phone : undefined}
          style={{ background: sample.color }}
        >
          <span aria-hidden>{sample.symbol}</span>
          <strong>{sample.title}</strong>
          <b>{sample.action} ↗</b>
        </article>
      </div>
    </section>
  );
}

function Tour() {
  const [step, setStep] = useState(tour[0]);
  return (
    <section id="tour" className={s.tour}>
      <h2>Inside the studio.</h2>
      <div className={s.options}>
        {tour.map((item) => (
          <button
            key={item.name}
            aria-pressed={item === step}
            onClick={() => setStep(item)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{step.detail}</p>
      <Image
        src={`/landing/${step.image}.png`}
        width={1440}
        height={900}
        alt={step.name + " with sample data"}
        sizes="(max-width: 1100px) 90vw, 980px"
      />
      <Link className={s.cta} href="/register">
        Create a template <ArrowUpRight />
      </Link>
    </section>
  );
}

export function Landing() {
  const [night, setNight] = useState(false);

  return (
    <main className={s.page} data-night={night}>
      <div className={s.wrap}>
        <header className={s.bar}>
          <strong>
            <Mail color="black" /> Mail Template Hub
          </strong>
          <nav>
            <a href="#demo">Try the demo</a>
            <a href="#tour">Product tour</a>
          </nav>
          <button
            onClick={() => setNight(!night)}
            aria-label="Dark landing page"
            aria-pressed={night}
          >
            {night ? <Sun /> : <Moon />}
          </button>
          <Link href="/login">
            Sign in <ArrowUpRight />
          </Link>
        </header>
        <div className={s.hero}>
          <div>
            <h1>
              Your inbox,
              <br />
              by design.
            </h1>
            <p>
              Build beautiful emails with AI and send them from Gmail or
              Outlook.
            </p>
            <div className={s.actions}>
              <Link className={s.cta} href="/register">
                Create a template
              </Link>
              <a href="#demo">Try the demo</a>
            </div>
          </div>
          <Image
            src="/landing/in-bloom.webp"
            alt="A floral invitation emerging from a lavender envelope"
            width={1254}
            height={1254}
            preload
            unoptimized
          />
        </div>
        <div className={s.features}>
          <span>
            <WandSparkles />
            Design with AI
          </span>
          <span>
            <Smartphone />
            Preview on mobile
          </span>
          <span>
            <Send />
            Send from your inbox
          </span>
        </div>
      </div>
      <Demo />
      <Tour />
      <footer className={s.bar}>
        Mail Template Hub{" "}
        <a href="/login">
          Sign in <Send size={18} />
        </a>
      </footer>
    </main>
  );
}
