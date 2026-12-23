"use client";

import React, { useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/* ------------------------------------------------------------------ */
/* Copy — written in Charity's voice as placeholder. Edit freely.      */
/* ------------------------------------------------------------------ */
type Note = {
  id: string;
  tag: string;
  text: string;
  /** resting tilt in degrees */
  rotate: number;
  /** desktop position inside the stage */
  pos: string;
  /** how far along the thread (0–1) this note appears */
  appearAt: number;
};

const NOTES: Note[] = [
  {
    id: "market",
    tag: "On the market",
    text: "Winnipeg rewards preparation. Know a neighbourhood's story before you worry about its price tag.",
    rotate: -4,
    pos: "left-[1%] top-[10px]",
    appearAt: 0.06,
  },
  {
    id: "buyers",
    tag: "For buyers",
    text: "Have the financing conversation first. It turns a hopeful search into a confident one.",
    rotate: 3,
    pos: "right-[1%] top-[70px]",
    appearAt: 0.34,
  },
  {
    id: "sellers",
    tag: "For sellers",
    text: "Presentation and pricing in the first two weeks shape most outcomes. Start there.",
    rotate: 3,
    pos: "left-[5%] top-[400px]",
    appearAt: 0.92,
  },
  {
    id: "always",
    tag: "Always",
    text: "Straight answers, returned calls, and no pressure. You set the pace; I keep up.",
    rotate: -3,
    pos: "right-[5%] top-[470px]",
    appearAt: 0.64,
  },
];

/* The thread visits the notes in this order (indexes into NOTES):
   top-left → top-right → bottom-right → bottom-left, circling the portrait. */
const THREAD_ORDER = [0, 1, 3, 2];

/* ------------------------------------------------------------------ */
/* Thread geometry                                                     */
/* ------------------------------------------------------------------ */
type Pt = { x: number; y: number };

function seg(a: Pt, b: Pt, bx: number, by: number) {
  const c1 = { x: a.x + (b.x - a.x) / 3 + bx, y: a.y + (b.y - a.y) / 3 + by };
  const c2 = { x: a.x + (2 * (b.x - a.x)) / 3 + bx, y: a.y + (2 * (b.y - a.y)) / 3 + by };
  return `C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
}

/* Like string pinned between nails: each leg sags a little. */
function buildPath([a, b, c, d]: Pt[]) {
  return `M ${a.x} ${a.y} ${seg(a, b, 0, 70)} ${seg(b, c, 90, 0)} ${seg(c, d, 0, 100)}`;
}

/* ------------------------------------------------------------------ */
/* Note card (shared by desktop + mobile)                              */
/* ------------------------------------------------------------------ */
function NoteFace({
  note,
  pinRef,
  showPin = true,
}: {
  note: Note;
  pinRef?: (el: HTMLSpanElement | null) => void;
  showPin?: boolean;
}) {
  return (
    <div className="relative rounded-[22px] bg-bg-ivory p-2 text-brand-dark shadow-[0_28px_40px_-16px_rgba(0,0,0,0.75)]">
      {showPin && (
        <span
          ref={pinRef}
          aria-hidden
          className="absolute left-1/2 top-3.5 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-brand-dark shadow-[0_0_0_5px_rgba(182,154,98,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]"
        />
      )}
      <div className="rounded-2xl border border-dashed border-brand-dark/25 bg-bg-stone/45 px-5 pb-6 pt-10">
        <h3 className="font-serif text-2xl leading-tight">{note.tag}</h3>
        <p className="mt-2 font-sans text-sm leading-relaxed text-brand-dark/75">{note.text}</p>
      </div>
    </div>
  );
}

/* Desktop: appears as the thread reaches it, straightens on hover.
   Both tilts pivot on the pin (transform-origin: top centre), so the
   thread's end never drifts when a note moves. */
function PinnedNote({
  note,
  progress,
  pinRef,
}: {
  note: Note;
  progress: MotionValue<number>;
  pinRef: (el: HTMLSpanElement | null) => void;
}) {
  const from = note.appearAt - 0.12;
  const opacity = useTransform(progress, [from, note.appearAt], [0, 1]);
  const scale = useTransform(progress, [from, note.appearAt], [0.9, 1]);
  const settle = useTransform(progress, [from, note.appearAt], [note.rotate * 1.2, 0]);

  return (
    <motion.div
      style={{ opacity, scale, rotate: settle, transformOrigin: "50% 0%" }}
      className={`absolute z-20 w-[240px] ${note.pos}`}
    >
      <motion.div
        initial={{ rotate: note.rotate }}
        whileHover={{ rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 18 }}
        style={{ transformOrigin: "50% 0%" }}
      >
        <NoteFace note={note} pinRef={pinRef} />
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Portrait — same arch shape as the About page, so the two pages      */
/* feel like one story.                                                */
/* ------------------------------------------------------------------ */
function Portrait({ className = "" }: { className?: string }) {
  return (
    <div className={`relative isolate ${className}`}>
      <div aria-hidden className="pointer-events-none absolute -inset-10 -z-10">
        <motion.div
          className="absolute h-[65%] w-[65%] rounded-full bg-accent-champagne/25 blur-3xl"
          style={{ top: "-4%", left: "-6%" }}
          animate={{ x: [0, 14, -8, 0], y: [0, -10, 8, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute h-[60%] w-[60%] rounded-full bg-brand-navy-light/35 blur-3xl"
          style={{ bottom: "-6%", right: "-6%" }}
          animate={{ x: [0, -12, 8, 0], y: [0, 10, -8, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <div className="relative h-full w-full overflow-hidden rounded-b-[32px] rounded-t-[150px] border border-accent-champagne/30 bg-bg-ivory/5 shadow-2xl shadow-black/60">
        <div
          aria-hidden
          className="absolute inset-0 z-10 bg-gradient-to-b from-accent-champagne/15 via-transparent to-brand-dark/40"
        />
        <Image
          src="/user1.21.png"
          alt="Charity Reimer, Winnipeg REALTOR®"
          fill
          sizes="(max-width: 1000px) 280px, 300px"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Signature — a cursive "Charity" stroke that writes itself in once. */
/* ------------------------------------------------------------------ */
function Signature() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mt-9">
      <svg
        viewBox="0 0 320 96"
        role="img"
        aria-label="Charity"
        className="-ml-1.5 h-20 w-64 overflow-visible text-accent-champagne"
      >
        {/* C — sweeping calligraphic loop */}
        <motion.path
          d="M 78 24 C 60 10, 26 18, 20 48 C 14 74, 34 86, 62 76 C 72 72, 79 66, 84 58"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* h — ascender stem + shoulder into a */}
        <motion.path
          d="M 84 58 L 96 14 C 98 8, 92 10, 90 22 L 82 74 C 91 56, 102 47, 110 49 C 116 50, 114 64, 118 71 C 122 76, 130 73, 136 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.55, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* a — counter-clockwise bowl + tail */}
        <motion.path
          d="M 156 53 C 147 47, 134 53, 132 65 C 130 74, 139 77, 148 70 L 156 53 C 154 64, 155 74, 164 72 C 170 70, 175 63, 179 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.45, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* r — stem + tight shoulder */}
        <motion.path
          d="M 179 56 L 174 75 M 177 63 C 183 52, 192 49, 198 55"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.3, delay: 0.98, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* i — short stroke + dot */}
        <motion.path
          d="M 206 54 L 201 74"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.2, delay: 1.18, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.circle
          cx="209.5"
          cy="41"
          r="1.9"
          fill="currentColor"
          initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.2 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.2, delay: 1.32 }}
        />

        {/* t — tall crossbar + stem + bottom flick */}
        <motion.path
          d="M 228 24 L 217 71 C 215 78, 222 80, 232 72"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.38, delay: 1.35, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M 213 44 L 239 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.22, delay: 1.52, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* y — cup + descender loop sweeping back under */}
        <motion.path
          d="M 245 53 L 241 68 C 240 73, 248 74, 255 64 L 261 52 L 248 96 C 243 110, 224 112, 218 102 C 214 95, 226 85, 286 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.65, delay: 1.65, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      <p className="mt-1 font-sans text-sm text-bg-ivory/60">
        Charity Reimer · REALTOR® · Winnipeg and surrounding rural areas
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export default function InsightsPerspective() {
  const reduceMotion = useReducedMotion();
  const maskId = useId().replace(/:/g, "");

  const stageRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);

  /* Measure where each pin really sits, so the thread lands exactly on
     them at every viewport width. Re-measured whenever the stage resizes. */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      const s = stage.getBoundingClientRect();
      if (s.width === 0) return setGeo(null); // hidden below 1000px
      const pts: Pt[] = [];
      for (const i of THREAD_ORDER) {
        const el = pinRefs.current[i];
        if (!el) return;
        const r = el.getBoundingClientRect();
        pts.push({ x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top });
      }
      setGeo({ w: s.width, h: s.height, d: buildPath(pts) });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  /* Scroll draws the thread; notes appear as it reaches them */
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 78%", "end 50%"],
  });
  const spring = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const progress = useTransform(spring, (v) => (reduceMotion ? 1 : Math.min(1, Math.max(0, v))));
  const pathLength = useTransform(progress, [0, 1], [0, 1]);

  return (
    <section
      id="perspective"
      aria-labelledby="perspective-heading"
      className="relative isolate overflow-hidden bg-brand-dark py-6 text-bg-ivory min-[1000px]:py-10"
    >
      {/* faint drafting grid, fading out toward the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(244,240,232,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,240,232,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at 50% 55%, black 15%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 55%, black 15%, transparent 70%)",
        }}
      />

      <div className="mx-auto w-full max-w-[92%] min-[1000px]:max-w-[1200px]">
        {/* -------------------------------------------------------- */}
        {/* Heading + personal introduction                           */}
        {/* -------------------------------------------------------- */}
        <div className="grid gap-10 min-[1000px]:grid-cols-2 min-[1000px]:gap-x-16">
          <h2
            id="perspective-heading"
            className="order-1 font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02] tracking-tight min-[1000px]:col-start-1 min-[1000px]:row-start-1"
          >
            A Perspective
            <span className="block italic">Worth Sharing.</span>
          </h2>

          {/* Portrait leads on small screens, sits in the stage on desktop */}
          <Portrait className="order-2 mx-auto h-[400px] w-full max-w-[280px] min-[1000px]:hidden" />

          <div className="order-3 max-w-xl min-[1000px]:col-start-2 min-[1000px]:row-start-1 min-[1000px]:pt-3">
            <p className="font-sans text-lg leading-[1.75] text-bg-ivory/85">
              Real estate is one of the few decisions that is both a number and a feeling. I&rsquo;ve
              spent my career helping people hold both at once: the price that makes sense on paper,
              and the place that makes sense on a Tuesday evening.
            </p>
            <p className="mt-5 font-sans text-base leading-[1.75] text-bg-ivory/70">
              Growing up in South Eastern Manitoba taught me to value straight answers and long
              relationships. I carry that into every conversation, whether it&rsquo;s a first condo
              in the city or an acreage out past the Perimeter. These pages are where I share what
              I&rsquo;m noticing in the Winnipeg market, and the advice I give most often.
            </p>
            <Signature />
          </div>
        </div>

        {/* -------------------------------------------------------- */}
        {/* DESKTOP STAGE: portrait circled by pinned notes           */}
        {/* -------------------------------------------------------- */}
        <div
          ref={stageRef}
          className="relative mt-20 hidden h-[760px] w-full min-[1000px]:block"
        >
          {/* thread */}
          {geo && (
            <svg
              aria-hidden
              width={geo.w}
              height={geo.h}
              viewBox={`0 0 ${geo.w} ${geo.h}`}
              className="pointer-events-none absolute inset-0 z-0 overflow-visible"
            >
              <defs>
                <mask
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x={-200}
                  y={-200}
                  width={geo.w + 400}
                  height={geo.h + 400}
                >
                  <motion.path
                    d={geo.d}
                    fill="none"
                    stroke="white"
                    strokeWidth={12}
                    strokeLinecap="round"
                    style={{ pathLength }}
                  />
                </mask>
              </defs>
              <path
                d={geo.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray="1 9"
                mask={`url(#${maskId})`}
                className="text-accent-champagne/80"
              />
            </svg>
          )}

          <Portrait className="absolute left-1/2 top-4 z-10 h-[430px] w-[300px] -translate-x-1/2" />

          {NOTES.map((note, i) => (
            <PinnedNote
              key={note.id}
              note={note}
              progress={progress}
              pinRef={(el) => {
                pinRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        {/* -------------------------------------------------------- */}
        {/* MOBILE / TABLET: notes hang off a dashed rail             */}
        {/* -------------------------------------------------------- */}
        <ol className="relative mx-auto mt-14 max-w-md space-y-8 pl-9 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:border-l-2 before:border-dashed before:border-accent-champagne/40 before:content-[''] min-[1000px]:hidden">
          {NOTES.map((note) => (
            <li key={note.id} className="relative">
              <span
                aria-hidden
                className="absolute -left-[33px] top-6 h-3.5 w-3.5 rounded-full bg-accent-champagne ring-4 ring-brand-dark"
              />
              <div style={{ transform: `rotate(${note.rotate / 3}deg)` }}>
                <NoteFace note={note} showPin={false} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}