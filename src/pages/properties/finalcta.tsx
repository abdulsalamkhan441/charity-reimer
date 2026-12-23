"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";

/* ------------------------------------------------------------------
   Self-contained. Dark by default. Colours come only from your
   globals.css @theme. Change the props to change the content.
------------------------------------------------------------------- */

interface Props {
  /** where the main button goes */
  ctaHref?: string;
  /** where the search form submits (GET ?q=...) */
  searchAction?: string;
  /** quick-search chips under the search box */
  suggestions?: string[];
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function FinalCtaSection({
  ctaHref = "/#contact",
  searchAction = "/properties",
  suggestions = ["Winnipeg", "Steinbach", "Morris", "Condo"],
}: Props) {
  const reduce = useReducedMotion();

  const group: Variants = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12 } } };
  const rise: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 28 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
  };

  return (
    <section className="bg-brand-dark px-3 py-16 text-bg-ivory md:px-5 md:py-28" aria-labelledby="final-cta-title">
      <motion.div
        variants={group}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mx-auto grid max-w-[1400px] gap-12 px-2 lg:grid-cols-12 lg:items-center lg:gap-10"
      >
        {/* ---------- left: story ---------- */}
        <div className="flex flex-col gap-8 lg:col-span-5">
          <motion.p variants={rise} className="flex items-center gap-2 text-sm text-bg-ivory/65">
            <span className="h-2 w-2 rounded-full bg-accent-champagne" />
            Reason to choose us
          </motion.p>
          <motion.h2 variants={rise} id="final-cta-title" className="text-5xl leading-[1.02] tracking-tight md:text-7xl">
            Discover the value behind <span className="italic text-accent-champagne">every address</span>
          </motion.h2>

          <motion.div variants={rise} className="max-w-md">
            <p className="leading-relaxed text-bg-ivory/70">
              Charity does the heavy lifting: reading the neighbourhood, the numbers and the fine print, so the home you choose still makes sense years after the keys are yours.
            </p>
            <Link
              href={ctaHref}
              className="group mt-7 inline-flex items-center gap-3 rounded-full bg-bg-ivory py-2 pl-6 pr-2 text-sm font-medium text-brand-dark transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne"
            >
              Find the right home for you
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-champagne text-brand-dark transition-transform duration-300 group-hover:rotate-45">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
            </Link>
          </motion.div>
        </div>

        {/* ---------- right: two cards ---------- */}
        <div className="grid gap-4 lg:col-span-7">
          {/* search */}
          <motion.div variants={rise} className="rounded-[1.75rem] border border-bg-ivory/10 bg-brand-navy-dark p-5 md:p-6">
            <form action={searchAction} method="get" role="search">
              <label className="flex items-center gap-2 rounded-full border border-bg-ivory/10 bg-brand-dark py-1.5 pl-4 pr-1.5 focus-within:border-accent-champagne">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="shrink-0 text-bg-ivory/50" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M20 20l-4-4" />
                </svg>
                <span className="sr-only">Search homes</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Search by town or home type"
                  className="w-full bg-transparent py-2 text-sm text-bg-ivory outline-none placeholder:text-bg-ivory/45"
                />
                <button type="submit" className="shrink-0 rounded-full bg-accent-champagne px-4 py-2 text-xs font-medium text-brand-dark transition-colors hover:bg-accent-champagne-hover">
                  Search
                </button>
              </label>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <Link
                  key={s}
                  href={`${searchAction}?q=${encodeURIComponent(s)}`}
                  className="rounded-full border border-bg-ivory/15 px-3 py-1 text-xs text-bg-ivory/80 transition-colors hover:border-accent-champagne hover:text-accent-champagne"
                >
                  {s}
                </Link>
              ))}
            </div>

            <h3 className="mt-10 text-xl">Find it in seconds</h3>
            <p className="mt-1 text-sm text-bg-ivory/65">Search every current listing by town or home type.</p>
          </motion.div>

          {/* trust */}
          <motion.div variants={rise} className="relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-brand-navy p-5 md:p-6">
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-accent-champagne/30" />
            <div aria-hidden className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 rounded-full border border-accent-champagne/40" />
            <motion.span
              initial={{ scale: reduce ? 1 : 0.6, rotate: reduce ? 0 : -12 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.3 }}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-champagne text-brand-dark"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </motion.span>
            <div className="mt-12">
              <h3 className="text-2xl">Honest guidance</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-bg-ivory/70">
                Straight answers at every step, so every decision feels clear.
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}