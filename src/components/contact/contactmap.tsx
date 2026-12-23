"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRightIcon } from "./heroicons";
import { PinIcon } from "./propertyicons";
import {
  CONTACT_LOCATION,
  DIRECTIONS_LINK,
  MAP_EMBED_SRC,
  MAP_LARGE_LINK,
  SERVICE_AREA,
} from "./contactdata";
import { EASE } from "./contactui";

export default function ContactMap() {
  // The map is inert until clicked so it never hijacks page scrolling on touch or wheel.
  const [active, setActive] = useState(false);

  return (
    <section aria-label="Map" className="mx-auto max-w-7xl px-5 pb-20 sm:px-9 lg:pb-28">
      <motion.div
        initial={{ clipPath: "inset(12% 8% 12% 8% round 3rem)", opacity: 0 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1.5rem)", opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 1.2, ease: EASE }}
        onPointerLeave={() => setActive(false)}
        className="relative h-[26rem] overflow-hidden rounded-arch border border-bg-ivory/10 bg-brand-navy-dark sm:h-[30rem] lg:h-[36rem]"
      >
        <iframe
          title={`Map of ${CONTACT_LOCATION}`}
          src={MAP_EMBED_SRC}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.85)_brightness(0.95)]"
        />
        <div className="pointer-events-none absolute inset-0 bg-brand-navy/40 mix-blend-color" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-dark/50 via-transparent to-transparent" />

        {!active && (
          <button
            type="button"
            onClick={() => setActive(true)}
            aria-label="Activate map to pan and zoom"
            className="group absolute inset-0 z-10 grid cursor-pointer place-items-end justify-items-center pb-6 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-champagne sm:pb-8"
          >
            <span className="rounded-full border border-bg-ivory/20 bg-brand-dark/70 px-5 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-bg-ivory backdrop-blur-md transition-colors duration-300 group-hover:border-accent-champagne group-hover:text-accent-champagne">
              Click to explore the map
            </span>
          </button>
        )}

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
          className="absolute left-3 top-3 z-20 w-[min(19rem,calc(100%-1.5rem))] rounded-3xl border border-bg-ivory/15 bg-brand-dark/80 p-5 backdrop-blur-xl sm:left-5 sm:top-5"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-champagne text-brand-dark">
              <PinIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="font-serif text-xl leading-tight text-bg-ivory">{CONTACT_LOCATION}</p>
              <p className="mt-1 text-xs leading-relaxed text-bg-ivory/60">{SERVICE_AREA}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-bg-ivory/10 pt-4 text-xs">
            <a
              href={DIRECTIONS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group/dir inline-flex items-center gap-2 font-semibold text-accent-champagne"
            >
              Get directions
              <ArrowUpRightIcon className="size-3.5 transition-transform duration-500 group-hover/dir:rotate-45" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a
              href={MAP_LARGE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="text-bg-ivory/55 transition-colors hover:text-bg-ivory"
            >
              © OpenStreetMap
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}