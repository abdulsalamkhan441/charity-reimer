"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type SVGProps } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon } from "./propertyicons";

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* -------------------------------- icons -------------------------------- */

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const MailIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

export const CopyIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

/* ------------------------------- Reveal ------------------------------- */

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------ SplitWords ------------------------------ */

export type Word = { t: string; accent?: boolean };

/** Masked word-by-word rise. Renders inline spans, so wrap it in your own h1/h2. */
export function SplitWords({
  words,
  delay = 0,
  inView = false,
  className,
}: {
  words: Word[];
  delay?: number;
  inView?: boolean;
  className?: string;
}) {
  const variants = useMemo(
    () => ({
      hidden: { y: "115%", rotate: 4 },
      show: (i: number) => ({
        y: 0,
        rotate: 0,
        transition: { duration: 0.95, ease: EASE, delay: delay + i * 0.07 },
      }),
    }),
    [delay],
  );

  const trigger = inView
    ? { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } }
    : { animate: "show" };

  return (
    <motion.span initial="hidden" {...trigger} className={className}>
      {words.map((w, i) => (
        <span key={`${w.t}-${i}`}>
          <span className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] pr-[0.06em] align-bottom">
            <motion.span
              custom={i}
              variants={variants}
              className={`inline-block origin-left ${w.accent ? "italic text-accent-champagne" : ""}`}
            >
              {w.t}
            </motion.span>
          </span>{" "}
        </span>
      ))}
    </motion.span>
  );
}

/* ------------------------------ CopyButton ------------------------------ */

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className={`relative grid size-9 place-items-center rounded-full border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-accent-champagne ${
          copied
            ? "border-accent-champagne bg-accent-champagne text-brand-dark"
            : "border-bg-ivory/15 text-bg-ivory/70 hover:border-accent-champagne hover:text-accent-champagne"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "done" : "copy"}
            initial={{ scale: 0.4, opacity: 0, rotate: -40 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid place-items-center"
          >
            {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {copied ? `${label} copied` : ""}
      </span>
    </>
  );
}