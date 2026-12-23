"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { HERO_IMAGE } from "./herodata";
import { SafeImage } from "./propertyui";
import { EASE } from "./contactui";
import Navbar from "../navbar";

const TITLE = "Contact";

const letter: Variants = {
  hidden: { y: "108%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 1.1, ease: EASE, delay: 0.6 + i * 0.05 },
  }),
};

export default function ContactBanner() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const outlineY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  return (
    <section ref={ref} id="top" className="relative bg-brand-dark p-2 sm:p-3">
      <Navbar/>

      <motion.div
        initial={{ clipPath: "inset(0% 0% 100% 0% round 1.5rem)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 1.5rem)" }}
        transition={{ duration: 1.2, ease: EASE }}
        className="relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-arch bg-brand-navy-dark sm:min-h-[30rem] lg:min-h-[34rem]"
      >
        {/* photo */}
        <motion.div
          style={reduce ? undefined : { y: imgY, scale: imgScale }}
          className="absolute inset-x-0 -inset-y-[8%]"
        >
          <motion.div
            initial={{ scale: 1.18 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, ease: EASE }}
            className="relative size-full"
          >
            <SafeImage src={HERO_IMAGE} alt="" sizes="100vw" priority className="object-[62%_center]" />
          </motion.div>
        </motion.div>

        {/* theme-colour grade + legibility */}
        <div className="pointer-events-none absolute inset-0 bg-brand-navy/30 mix-blend-multiply" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-brand-dark/80 via-brand-dark/25 to-brand-dark/85" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-brand-dark/70 via-transparent to-transparent" />

        {/* outlined vertical word */}
        <motion.span
          aria-hidden="true"
          style={reduce ? undefined : { y: outlineY }}
          className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 select-none font-serif text-[5.5rem] leading-none text-transparent opacity-45 [-webkit-text-stroke:1px_var(--color-bg-ivory)] [writing-mode:vertical-rl] rotate-180 md:block lg:right-10 lg:text-[7rem]"
        >
          {TITLE}
        </motion.span>

        {/* title block */}
        <motion.div
          style={reduce ? undefined : { y: titleY }}
          className="relative z-10 px-6 pb-14 pt-40 sm:px-10 sm:pb-16 lg:px-14 lg:pb-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}
            className="flex items-center gap-4"
          >
            <span className="h-px w-10 shrink-0 bg-accent-champagne" />
            <span className="whitespace-nowrap text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-accent-champagne sm:text-[0.68rem] sm:tracking-[0.28em]">
              Charity Reimer · Winnipeg REALTOR®
            </span>
          </motion.div>

          <h1 aria-label={TITLE} className="mt-5 font-serif text-[clamp(3.6rem,12vw,9rem)] leading-[0.95] tracking-tight text-bg-ivory">
            <motion.span initial="hidden" animate="show" aria-hidden="true" className="flex overflow-hidden pb-[0.12em]">
              {[...TITLE].map((ch, i) => (
                <motion.span key={i} custom={i} variants={letter} className="inline-block">
                  {ch}
                </motion.span>
              ))}
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.2 }}
            className="mt-5 max-w-md text-sm leading-relaxed text-bg-ivory/75 sm:text-base"
          >
            Buying, selling or just curious? Start a conversation, no pressure.
          </motion.p>
        </motion.div>

        {/* breadcrumb notch */}
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 1.4 }}
          className="absolute bottom-0 right-0 z-20 rounded-tl-3xl bg-brand-dark py-3.5 pl-6 pr-6 sm:py-4 sm:pl-8 sm:pr-8"
        >
          <ol className="flex items-center gap-2 text-xs text-bg-ivory/60">
            <li>
              <Link href="/" className="transition-colors hover:text-accent-champagne">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-bg-ivory/30">
              /
            </li>
            <li aria-current="page" className="font-medium text-bg-ivory">
              Contact
            </li>
          </ol>
        </motion.nav>
      </motion.div>
    </section>
  );
}