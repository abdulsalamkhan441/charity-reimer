"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Filter model — kept so existing imports keep working. The topic    */
/* filters now live on the article list below (category chips), so    */
/* the hero no longer shows its own filter bar.                       */
/* ------------------------------------------------------------------ */
export type InsightFilters = {
  topic: string;
  area: string;
  time: string;
  author: string;
};

const DEFAULT_FILTERS: InsightFilters = {
  topic: "All topics",
  area: "All of Winnipeg",
  time: "Any length",
  author: "Everyone",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2400&q=80`;

const HERO_PHOTOS = [
  unsplash("photo-1560448204-e02f11c3d0e2"),
  unsplash("photo-1570129477492-45c003edd2be"),
  unsplash("photo-1486406146926-c627a92ad1ab"),
  unsplash("photo-1545324418-cc1a3fa10c00"),
];

type Props = {
  imageSrc?: string;
  imageAlt?: string;
  onExplore?: (filters: InsightFilters) => void;
};

export default function InsightsHero({
  imageSrc,
  imageAlt = "A light-filled, welcoming home interior",
  onExplore,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const photos = imageSrc ? [imageSrc, ...HERO_PHOTOS] : HERO_PHOTOS;
  const [photoIndex, setPhotoIndex] = useState(0);
  const photoSrc = photos[photoIndex] ?? null;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "10%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.08]);
  const topY = useTransform(scrollYProgress, [0, 0.6], ["0px", reduceMotion ? "0px" : "-48px"]);
  const topOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const bottomY = useTransform(scrollYProgress, [0, 0.6], ["0px", reduceMotion ? "0px" : "-24px"]);
  const bottomOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  const handleExplore = () => {
    if (onExplore) return onExplore(DEFAULT_FILTERS);
    (document.getElementById("latest-articles") ?? document.getElementById("featured"))?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Insights introduction"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-brand-dark text-bg-ivory"
    >
      {/* Photograph + parallax */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="absolute inset-x-0 -top-[15%] z-0 h-[130%] will-change-transform"
      >
        {photoSrc && (
          <Image
            src={photoSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            onError={() => setPhotoIndex((i) => i + 1)}
          />
        )}
      </motion.div>

      {/* Legibility overlays */}
      <div
        aria-hidden
        className="absolute inset-0 z-[1] bg-gradient-to-b from-brand-dark/60 via-brand-dark/15 to-brand-dark/30"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 z-[1] h-[55%] bg-gradient-to-b from-brand-dark/55 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-[1] h-[48%] bg-gradient-to-t from-brand-dark via-brand-dark/75 to-transparent"
      />

      {/* Headline */}
      <div className="relative z-10 mx-auto w-full max-w-[92%] pt-32 text-center min-[1000px]:max-w-[1400px] min-[1000px]:px-6 min-[1000px]:pt-36">
        <motion.div style={{ y: topY, opacity: topOpacity }}>
          <h1 className="mx-auto max-w-5xl font-serif text-[clamp(2.4rem,6.2vw,5.75rem)] font-normal leading-[1.06] tracking-[-0.015em] text-bg-ivory">
            <span className="block overflow-hidden pb-[0.14em]">
              <motion.span
                initial={reduceMotion ? false : { y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
                className="block"
              >
                Perspectives on{" "}
                <span className="italic text-accent-champagne">Real Estate</span>
                <span className="text-accent-champagne">.</span>
              </motion.span>
            </span>
            <span className="-mt-[0.06em] block overflow-hidden pb-[0.14em]">
              <motion.span
                initial={reduceMotion ? false : { y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
                className="block"
              >
                Know the market before you move.
              </motion.span>
            </span>
          </h1>
        </motion.div>
      </div>

      <div className="flex-1" />

      {/* Subtitle + CTA */}
      <motion.div
        style={{ y: bottomY, opacity: bottomOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-[92%] flex-col items-center px-0 pb-12 text-center min-[1000px]:pb-16"
      >
        <motion.p
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.75 }}
          className="max-w-xl font-sans text-xs uppercase tracking-[0.18em] text-bg-ivory/80 sm:text-sm"
        >
          Local knowledge, market perspectives, and thoughtful advice to guide your next move.
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.95 }}
          className="mt-8"
        >
          <button
            type="button"
            onClick={handleExplore}
            className="group inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-bg-ivory px-9 py-4 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-brand-dark shadow-xl shadow-black/30 transition-colors duration-300 hover:bg-accent-champagne focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg-ivory"
          >
            Browse insights
            <ArrowUpRight
              size={16}
              aria-hidden
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}