"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PHONE_DISPLAY, PHONE_HREF } from "./herodata";
import { ArrowUpRightIcon, PhoneIcon } from "./heroicons";
import { MARQUEE_WORDS } from "./contactdata";
import { Reveal, SplitWords } from "./contactui";

export default function ContactCta() {
  const reduce = useReducedMotion();

  const jumpToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById("message");
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => el.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), reduce ? 0 : 700);
  };

  const group = (
    <div className="flex shrink-0 items-center gap-10 pr-10 font-serif text-[22vw] uppercase leading-none text-bg-ivory sm:text-[16vw] lg:text-[12vw]">
      {MARQUEE_WORDS.map((w) => (
        <span key={w} className="flex items-center gap-10">
          {w}
          <span className="size-[0.12em] rounded-full bg-accent-champagne" />
        </span>
      ))}
    </div>
  );

  return (
    <section className="bg-brand-dark p-2 pt-0 sm:p-3 sm:pt-0">
      <div className="relative isolate overflow-hidden rounded-arch bg-brand-navy px-6 py-20 text-center sm:px-12 lg:py-28">
        {/* drifting wordmark */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none overflow-hidden opacity-[0.06]">
          <motion.div
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 45, ease: "linear", repeat: Infinity }}
            className="flex w-max"
          >
            {group}
            {group}
          </motion.div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-accent-champagne/20 blur-3xl" />

        <Reveal y={16} className="flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-accent-champagne" />
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-accent-champagne">Ready when you are</span>
          <span className="h-px w-10 bg-accent-champagne" />
        </Reveal>

        <h2 className="mx-auto mt-6 max-w-3xl font-serif text-[clamp(2.4rem,6vw,5rem)] leading-[1.04] tracking-tight text-bg-ivory">
          <SplitWords
            inView
            words={[
              { t: "Your" },
              { t: "next" },
              { t: "chapter", accent: true },
              { t: "starts", accent: true },
              { t: "here." },
            ]}
          />
        </h2>

        <Reveal delay={0.2} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={PHONE_HREF}
            className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-bg-ivory pl-7 pr-2 text-sm font-semibold text-brand-dark transition-transform duration-300 active:scale-[0.97]"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent-champagne transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
            <PhoneIcon className="relative size-4" />
            <span className="relative">Call {PHONE_DISPLAY}</span>
            <span className="relative grid size-10 place-items-center rounded-full bg-brand-dark text-accent-champagne">
              <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover:rotate-45" />
            </span>
          </a>

          <a
            href="#message"
            onClick={jumpToForm}
            className="inline-flex h-14 items-center rounded-full border border-bg-ivory/25 px-8 text-sm font-semibold text-bg-ivory transition-colors duration-300 hover:border-accent-champagne hover:text-accent-champagne"
          >
            Send a message
          </a>
        </Reveal>
      </div>
    </section>
  );
}