"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

type Intent = "buying" | "selling" | "both";

const INTENT_COPY: Record<
  Intent,
  {
    eyebrow: string;
    headline: string;
    note: string;
    cta: string;
    href: string;
  }
> = {
  buying: {
    eyebrow: "Pinned to your search",
    headline: "Find the rooms that hold up on a Tuesday night.",
    note: "Private neighbourhood notes, active Winnipeg & rural listings, and zero-pressure financing prep.",
    cta: "Start a buyer briefing",
    href: "/contact?intent=buying",
  },
  selling: {
    eyebrow: "Pinned to your launch",
    headline: "Win the first fourteen days on the market.",
    note: "Pricing strategy, presentation notes, and a custom room-by-room readiness memo.",
    cta: "Request a listing memo",
    href: "/contact?intent=selling",
  },
  both: {
    eyebrow: "Pinned to your move",
    headline: "Time the handoff without losing your footing.",
    note: "Bridge-timing scenarios, equity math, and a calm plan from first walkthrough to keys.",
    cta: "Map the transition",
    href: "/contact?intent=both",
  },
};

export default function InsightsClosingCta() {
  const reduceMotion = useReducedMotion();
  const [intent, setIntent] = useState<Intent>("buying");
  const [stamped, setStamped] = useState(false);

  const active = INTENT_COPY[intent];

  return (
    <section
      aria-labelledby="insights-cta-heading"
      className="relative isolate overflow-hidden bg-brand-dark py-28 text-bg-ivory min-[1000px]:py-36"
    >
      {/* Matching faint drafting grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(244,240,232,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,240,232,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at 50% 50%, black 18%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, black 18%, transparent 72%)",
        }}
      />

      {/* Ambient champagne aura */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-champagne/10 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-[92%] min-[1000px]:max-w-[1200px]">
        <div className="relative w-full">
          {/* Thread rail spanning the full 1200px column */}
          <svg
            aria-hidden
            viewBox="0 0 1200 120"
            className="pointer-events-none -mb-7 h-20 w-full overflow-visible text-accent-champagne/65"
          >
            <motion.path
              d="M 48 102 C 290 12, 490 12, 600 86 C 710 12, 910 12, 1152 102"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="1 9"
              strokeLinecap="round"
              initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          {/* Dark champagne-framed dispatch folio (no white/ivory slab) */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: "spring", stiffness: 170, damping: 24 }}
            className="relative rounded-[28px] border border-accent-champagne/25 bg-brand-navy-light/35 p-2.5 shadow-[0_36px_70px_-22px_rgba(0,0,0,0.85)] backdrop-blur-sm"
          >
            {/* Brass pin */}
            <span
              aria-hidden
              className="absolute left-1/2 top-4 z-20 h-4 w-4 -translate-x-1/2 rounded-full bg-accent-champagne shadow-[0_0_0_6px_rgba(182,154,98,0.18),inset_0_1px_0_rgba(255,255,255,0.45)]"
            />

            <div className="relative overflow-hidden rounded-[22px] border border-dashed border-accent-champagne/30 bg-brand-dark/80 px-6 pb-10 pt-12 min-[1000px]:px-14 min-[1000px]:pb-12">
              {/* Postmark stamp */}
              <motion.div
                aria-hidden
                initial={false}
                animate={
                  stamped
                    ? { rotate: -12, scale: 1, opacity: 0.9 }
                    : { rotate: -6, scale: 0.96, opacity: 0.5 }
                }
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="pointer-events-none absolute right-8 top-7 hidden select-none rounded-full border border-accent-champagne/45 px-4 py-2 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-accent-champagne/80 sm:block"
              >
                <span className="block">WPG · MB</span>
                <span className="block font-serif text-xs italic tracking-normal text-bg-ivory">
                  Charity Desk
                </span>
              </motion.div>

              <div className="grid gap-8 min-[1000px]:grid-cols-[1.35fr_0.65fr] min-[1000px]:items-end min-[1000px]:gap-12">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-champagne/80">
                    {active.eyebrow}
                  </p>

                  {/* Interactive dispatch selector */}
                  <div
                    role="tablist"
                    aria-label="Choose your next step"
                    className="mt-5 inline-flex flex-wrap gap-1.5 rounded-full border border-accent-champagne/20 bg-brand-dark/70 p-1"
                  >
                    {(
                      [
                        ["buying", "Buying"],
                        ["selling", "Selling"],
                        ["both", "Selling & Buying"],
                      ] as const
                    ).map(([key, label]) => {
                      const selected = intent === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setIntent(key);
                            setStamped(true);
                          }}
                          className={`rounded-full px-4 py-1.5 font-sans text-xs font-medium transition ${
                            selected
                              ? "bg-accent-champagne text-brand-dark shadow-sm"
                              : "text-bg-ivory/70 hover:text-bg-ivory"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <h2
                    id="insights-cta-heading"
                    className="mt-7 max-w-3xl font-serif text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] tracking-tight text-bg-ivory"
                  >
                    {active.headline}
                  </h2>

                  <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-bg-ivory/70">
                    {active.note}
                  </p>
                </div>

                <div className="flex flex-col gap-3 min-[1000px]:items-end">
                  <Link
                    href={active.href}
                    onMouseEnter={() => setStamped(true)}
                    className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-accent-champagne px-7 py-3.5 font-sans text-sm font-medium text-brand-dark shadow-lg shadow-black/35 transition hover:-translate-y-0.5 hover:bg-bg-ivory min-[1000px]:w-auto"
                  >
                    <span>{active.cta}</span>
                    <span
                      aria-hidden
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </Link>

                  <Link
                    href="/properties"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent-champagne/30 px-6 py-3.5 font-sans text-sm text-bg-ivory/80 transition hover:border-accent-champagne/70 hover:text-bg-ivory min-[1000px]:w-auto"
                  >
                    Browse active homes
                  </Link>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-accent-champagne/15 pt-5 text-xs text-bg-ivory/55">
                <span className="font-serif text-base italic text-accent-champagne">
                  Written on the desk of Charity Reimer
                </span>
                <span>No automated drip sequences · Direct reply</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}