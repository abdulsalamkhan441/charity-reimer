"use client";

import { useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRightIcon } from "./heroicons";
import { AreaIcon, BathIcon, BedIcon, HeartIcon, PinIcon } from "./propperty-icons";
import type { Property } from "./propertiesdata";
import { SafeImage, formatCAD, formatNumber } from "./property-ui";

/** Corner radii shared with the modal so the arch → panel morph is smooth. */
export const ARCH = 160;
export const SOFT = 20;

type Props = {
  property: Property;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onOpen: (id: string) => void;
};

export default function PropertyCard({
  property: p,
  saved,
  onToggleSave,
  onOpen,
}: Props) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [hover, setHover] = useState(false);

  // 3D tilt
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });

  // spotlight that follows the cursor
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mx}px ${my}px, color-mix(in oklab, var(--color-accent-champagne) 20%, transparent), transparent 70%)`;

  // "View" bubble that trails the cursor over the photo
  const bx = useSpring(0, { stiffness: 420, damping: 32 });
  const by = useSpring(0, { stiffness: 420, damping: 32 });

  const onCardMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    mx.set(px);
    my.set(py);
    if (!reduce) {
      ry.set((px / r.width - 0.5) * 7);
      rx.set(-(py / r.height - 0.5) * 7);
    }
  };

  const onCardLeave = () => {
    mx.set(-400);
    my.set(-400);
    rx.set(0);
    ry.set(0);
  };

  const onImageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const n = p.images.length;
    setIdx(Math.min(n - 1, Math.max(0, Math.floor((x / r.width) * n))));
    bx.set(x);
    by.set(e.clientY - r.top);
  };

  const open = () => {
    setHover(false);
    rx.set(0);
    ry.set(0);
    onOpen(p.id);
  };

  const isLive = p.status === "Open house" || p.status === "New listing";

  return (
    <motion.article
      onPointerMove={onCardMove}
      onPointerLeave={onCardLeave}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      className="group relative flex h-full flex-col rounded-arch border border-bg-ivory/10 bg-brand-navy/45 p-3 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] transition-colors duration-500 hover:border-accent-champagne/40"
    >
      {/* cursor spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* ARCH PHOTO — shared element with the modal gallery */}
      <motion.div
        layoutId={`prop-img-${p.id}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => {
          setHover(false);
          setIdx(0);
        }}
        onPointerMove={onImageMove}
        onClick={open}
        style={{
          borderTopLeftRadius: ARCH,
          borderTopRightRadius: ARCH,
          borderBottomLeftRadius: SOFT,
          borderBottomRightRadius: SOFT,
        }}
        className="relative aspect-[4/4.7] cursor-pointer overflow-hidden bg-brand-navy"
      >
        <motion.div layout className="absolute inset-0">
          <div className="absolute inset-0 transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]">
            {p.images.map((src, i) => (
              <motion.div
                key={src}
                initial={false}
                animate={{ opacity: i === idx ? 1 : 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0"
                aria-hidden={i !== 0}
              >
                <SafeImage
                  src={src}
                  alt={i === 0 ? `${p.title} — ${p.location}` : ""}
                  sizes="(min-width:1280px) 28vw, (min-width:640px) 44vw, 92vw"
                />
              </motion.div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-dark/80 via-transparent to-brand-dark/25" />

          {/* status */}
          <span className="absolute left-1/2 top-5 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-bg-ivory/25 bg-brand-dark/55 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-bg-ivory backdrop-blur-md">
            {isLive && (
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-champagne opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-accent-champagne" />
              </span>
            )}
            {p.status}
          </span>

          {/* price chip */}
          <span className="pointer-events-none absolute bottom-9 left-4 rounded-full border border-bg-ivory/20 bg-brand-dark/60 px-4 py-2 font-serif text-lg leading-none text-bg-ivory backdrop-blur-md">
            {formatCAD(p.price)}
          </span>

          {/* save */}
          <motion.button
            type="button"
            aria-label={saved ? `Remove ${p.title} from saved` : `Save ${p.title}`}
            aria-pressed={saved}
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(p.id);
            }}
            className={`absolute bottom-8 right-4 grid size-10 place-items-center rounded-full border backdrop-blur-md transition-colors duration-300 ${
              saved
                ? "border-accent-champagne bg-accent-champagne text-brand-dark"
                : "border-bg-ivory/25 bg-brand-dark/55 text-bg-ivory hover:border-accent-champagne hover:text-accent-champagne"
            }`}
          >
            <motion.span
              key={String(saved)}
              initial={{ scale: saved ? 0.4 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 12 }}
              className="grid place-items-center"
            >
              <HeartIcon
                className="size-[18px]"
                fill={saved ? "currentColor" : "none"}
              />
            </motion.span>
          </motion.button>

          {/* scrub ticks */}
          <div aria-hidden="true" className="absolute inset-x-5 bottom-3.5 flex gap-1.5">
            {p.images.map((_, i) => (
              <span
                key={i}
                className="h-0.5 flex-1 overflow-hidden rounded-full bg-bg-ivory/30"
              >
                <motion.span
                  className="block h-full bg-bg-ivory"
                  initial={false}
                  animate={{ width: i === idx ? "100%" : "0%" }}
                  transition={{ duration: 0.35 }}
                />
              </span>
            ))}
          </div>

          {/* trailing "View" bubble (mouse only) */}
          <motion.div
            aria-hidden="true"
            style={{ x: bx, y: by }}
            className="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(pointer:fine)]:block"
          >
            <motion.span
              animate={{ scale: hover ? 1 : 0, opacity: hover ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 26 }}
              className="-ml-8 -mt-8 grid size-16 place-items-center rounded-full bg-accent-champagne text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-dark shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6)]"
            >
              View
            </motion.span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* BODY */}
      <div className="relative flex flex-1 flex-col px-2 pb-1 pt-5">
        <div className="flex items-center justify-between gap-3 text-[0.62rem] font-semibold uppercase tracking-[0.2em]">
          <span className="text-accent-champagne">{p.category}</span>
          <span className="inline-flex items-center gap-1.5 text-bg-ivory/55">
            <PinIcon className="size-3.5" />
            {p.location}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-2xl leading-tight text-bg-ivory">
          {p.title}
        </h3>

        <ul className="mt-3 flex items-center gap-4 text-xs text-bg-ivory/70">
          <li className="inline-flex items-center gap-1.5">
            <BedIcon className="size-4 text-accent-champagne" />
            {p.beds} bd
          </li>
          <li className="inline-flex items-center gap-1.5">
            <BathIcon className="size-4 text-accent-champagne" />
            {p.baths} ba
          </li>
          <li className="inline-flex items-center gap-1.5">
            <AreaIcon className="size-4 text-accent-champagne" />
            {formatNumber(p.sqft)} sq ft
          </li>
        </ul>

        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-bg-ivory/65">
          {p.blurb}
        </p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <li
              key={t}
              className="rounded-full border border-accent-champagne/35 bg-accent-champagne/10 px-3 py-1 text-[0.68rem] text-accent-champagne"
            >
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={open}
            aria-label={`View details for ${p.title}`}
            className="group/btn flex h-14 w-full items-center justify-between rounded-2xl border border-bg-ivory/10 bg-bg-ivory/5 pl-5 pr-2 text-sm font-medium text-bg-ivory transition-colors duration-300 hover:bg-bg-ivory/10 focus-visible:outline-2 focus-visible:outline-accent-champagne"
          >
            View details
            <span className="grid size-10 place-items-center rounded-full bg-brand-dark/70 text-accent-champagne transition-colors duration-300 group-hover/btn:bg-accent-champagne group-hover/btn:text-brand-dark">
              <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover/btn:rotate-45" />
            </span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}