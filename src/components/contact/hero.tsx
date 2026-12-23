"use client";

import Image from "next/image";
import { useRef } from "react";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import { ArrowUpRightIcon } from "./heroicons";
import { FLOATING_CARDS, HERO_CUTOUT, HERO_IMAGE } from "./herodata";
import Navbar from "../navbar";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HEADLINE = [
  { t: "Buy" },
  { t: "and" },
  { t: "sell" },
  { t: "with" },
  { t: "confidence", accent: true },
  { t: "with" },
  { t: "Charity." },
];

const WORDMARK = ["Charity", "Reimer"];

/* ------------------------------ variants ------------------------------ */

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE, delay },
  }),
};

const headlineWord: Variants = {
  hidden: { y: "115%", rotate: 4 },
  show: (i: number) => ({
    y: 0,
    rotate: 0,
    transition: { duration: 0.95, ease: EASE, delay: 0.75 + i * 0.07 },
  }),
};

const wordmarkLetter: Variants = {
  hidden: { y: "105%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 1.2, ease: EASE, delay: 0.55 + i * 0.05 },
  }),
};

/* ------------------------------ sub-parts ------------------------------ */

function FloatingCard({
  card,
  index,
  sx,
  sy,
  reduce,
}: {
  card: (typeof FLOATING_CARDS)[number];
  index: number;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  reduce: boolean;
}) {
  const depth = index + 1;
  const x = useTransform(sx, [-0.5, 0.5], [16 * depth, -16 * depth]);
  const y = useTransform(sy, [-0.5, 0.5], [10 * depth, -10 * depth]);

  return (
    <motion.div
      style={reduce ? undefined : { x, y }}
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1, ease: EASE, delay: 1.5 + index * 0.18 }}
      className={`pointer-events-auto ${index === 1 ? "mr-10 lg:mr-20" : ""}`}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -10, 0] }}
        transition={{
          duration: 5 + index * 1.3,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.8,
        }}
        whileHover={{ scale: 1.04 }}
        className="relative w-52 overflow-hidden rounded-3xl border border-bg-ivory/25 bg-bg-ivory/10 p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] backdrop-blur-xl lg:w-64 lg:p-6"
      >
        {/* glass highlight */}
        <span className="pointer-events-none absolute inset-0 bg-linear-to-br from-bg-ivory/25 via-transparent to-transparent" />
        <span className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-accent-champagne/30 blur-2xl" />

        <div className="relative">
          <p className="font-serif text-4xl leading-none text-bg-ivory lg:text-5xl">
            {card.value}
            <span className="text-accent-champagne">+</span>
          </p>
          <p className="mt-3 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-accent-champagne">
            {card.label}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-bg-ivory/75">
            {card.text}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function MagneticCta() {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href="/contact"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-bg-ivory py-2 pl-6 pr-2 text-brand-dark shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)]"
    >
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent-champagne transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
      <span className="relative text-[0.7rem] font-semibold uppercase tracking-[0.18em]">
        Start a conversation
      </span>
      <span className="relative grid size-10 place-items-center rounded-full bg-brand-dark text-accent-champagne">
        <ArrowUpRightIcon className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45" />
      </span>
    </motion.a>
  );
}

/* -------------------------------- hero -------------------------------- */

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;

  // scroll parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const wordY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  // mouse parallax (normalised -0.5 → 0.5)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const wordX = useTransform(sx, [-0.5, 0.5], [14, -14]);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const layerStyle = reduce ? undefined : { y: imgY, scale: imgScale };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        ref={sectionRef}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className="relative bg-brand-dark p-2 sm:p-3"
      >
        <Navbar/>

        {/* Panel that "unrolls" on load */}
        <motion.div
          initial={{ clipPath: "inset(0% 0% 100% 0% round 1.5rem)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0% round 1.5rem)" }}
          transition={{ duration: 1.3, ease: EASE }}
          className="relative isolate min-h-[max(calc(100svh-1.5rem),44rem)] overflow-hidden rounded-arch bg-brand-navy-dark"
        >
          {/* Background photo */}
          <motion.div
            style={layerStyle}
            className="absolute inset-x-0 -inset-y-[10%] -z-0"
          >
            <motion.div
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2.4, ease: EASE }}
              className="relative size-full"
            >
              <Image
                src={HERO_IMAGE}
                alt="Modern luxury home at dusk"
                fill
                priority
                sizes="100vw"
                className="object-cover object-[62%_center]"
              />
            </motion.div>
          </motion.div>

          {/* Colour grade + legibility overlays (theme colours only) */}
          <div className="pointer-events-none absolute inset-0 bg-brand-navy/25 mix-blend-multiply" />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-brand-dark/75 via-brand-dark/10 to-brand-dark/85" />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-brand-dark/60 via-transparent to-transparent" />

          {/* Giant wordmark — sits between photo and optional cutout */}
          <motion.div
            aria-hidden="true"
            style={reduce ? undefined : { y: wordY, x: wordX }}
            className="pointer-events-none absolute inset-x-0 bottom-[15%] z-10 select-none md:bottom-[13%]"
          >
            <motion.div
              initial="hidden"
              animate="show"
              className="flex flex-col items-center font-serif uppercase leading-[0.82] tracking-[-0.02em] text-bg-ivory text-[19vw] md:flex-row md:justify-center md:gap-[0.22em] md:text-[9vw] [mask-image:linear-gradient(to_bottom,black_30%,transparent_94%)]"
            >
              {WORDMARK.map((word, wi) => (
                <span key={word} className="flex overflow-hidden pb-[0.08em]">
                  {[...word].map((ch, i) => (
                    <motion.span
                      key={`${word}-${i}`}
                      custom={wi * 7 + i}
                      variants={wordmarkLetter}
                      className="inline-block"
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* Optional foreground cutout (true "text behind building" depth) */}
          {HERO_CUTOUT && (
            <motion.div
              style={layerStyle}
              className="pointer-events-none absolute inset-x-0 -inset-y-[10%] z-[15]"
            >
              <Image
                src={HERO_CUTOUT}
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[62%_center]"
              />
            </motion.div>
          )}

          {/* Headline block */}
          <motion.div
            style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}
            className="relative z-20 max-w-[46rem] px-6 pt-32 sm:px-10 sm:pt-40 lg:px-14 lg:pt-44"
          >
            <motion.div initial="hidden" animate="show">
              <motion.div
                variants={fadeUp}
                custom={0.6}
                className="flex items-center gap-4"
              >
                <span className="h-px w-10 bg-accent-champagne" />
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-accent-champagne sm:text-[0.68rem]">
                  Charity Reimer · Winnipeg REALTOR®
                </span>
              </motion.div>

              <h1 className="mt-6 text-[clamp(2.4rem,5.4vw,4.9rem)] leading-[1.02] tracking-tight text-bg-ivory">
                {HEADLINE.map((w, i) => (
                  <span key={`${w.t}-${i}`}>
                    <span className="inline-block overflow-hidden pb-[0.16em] pr-[0.06em] align-bottom -mb-[0.16em]">
                      <motion.span
                        custom={i}
                        variants={headlineWord}
                        className={`inline-block origin-left ${
                          w.accent ? "italic text-accent-champagne" : ""
                        }`}
                      >
                        {w.t}
                      </motion.span>
                    </span>{" "}
                  </span>
                ))}
              </h1>

              <motion.p
                variants={fadeUp}
                custom={1.5}
                className="mt-6 max-w-md text-sm leading-relaxed text-bg-ivory/75 sm:text-base"
              >
                Helping families make thoughtful real estate decisions across
                Winnipeg and surrounding rural areas with personalized service,
                honest guidance, and care.
              </motion.p>
            </motion.div>
          </motion.div>

          {/* Floating glass cards */}
          <div className="pointer-events-none absolute right-6 top-[40%] z-20 hidden flex-col items-end gap-4 md:flex lg:right-12">
            {FLOATING_CARDS.map((card, i) => (
              <FloatingCard
                key={card.value}
                card={card}
                index={i}
                sx={sx}
                sy={sy}
                reduce={reduce}
              />
            ))}
          </div>

          {/* Bottom row */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 0.8 }}
            className="absolute bottom-10 left-10 z-20 hidden max-w-[11rem] text-[0.62rem] uppercase leading-relaxed tracking-[0.25em] text-bg-ivory/70 md:block lg:left-14"
          >
            Winnipeg &amp; surrounding rural areas
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.9, ease: EASE }}
            className="absolute inset-x-0 bottom-7 z-30 flex justify-center sm:bottom-10"
          >
            <MagneticCta />
          </motion.div>

          <motion.a
            href="/aboutus"
            aria-label="Scroll to next section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 0.8 }}
            className="absolute bottom-10 right-10 z-20 hidden items-center gap-3 text-[0.62rem] uppercase tracking-[0.25em] text-bg-ivory/70 md:flex lg:right-14"
          >
            Scroll
            <span className="relative h-10 w-px overflow-hidden bg-bg-ivory/25">
              <motion.span
                animate={reduce ? undefined : { y: ["-100%", "100%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-x-0 h-1/2 bg-accent-champagne"
              />
            </span>
          </motion.a>
        </motion.div>
      </section>
    </MotionConfig>
  );
}