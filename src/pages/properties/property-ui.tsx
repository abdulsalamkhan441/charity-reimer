"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { HomeIcon } from "./propperty-icons";

/* ------------------------------ formatting ------------------------------ */

const cad = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("en-CA");

export const formatCAD = (n: number) => cad.format(Math.round(n));
export const formatNumber = (n: number) => num.format(Math.round(n));

/* ------------------------------ mortgage math ------------------------------ */

/**
 * Canadian fixed-rate mortgages compound semi-annually, so the effective
 * monthly rate is (1 + r/2)^(2/12) - 1 rather than r/12.
 */
export function monthlyPayment(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const i = Math.pow(1 + annualRatePct / 100 / 2, 2 / 12) - 1;
  if (i === 0) return principal / n;
  return (principal * i) / (1 - Math.pow(1 + i, -n));
}

/* ------------------------------ AnimatedNumber ------------------------------ */

export function AnimatedNumber({
  value,
  format = formatNumber,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const source = useMotionValue(value);
  const spring = useSpring(source, { stiffness: 110, damping: 22, mass: 0.6 });
  const text = useTransform(spring, (v) => format(v));

  useEffect(() => {
    source.set(value);
  }, [value, source]);

  return <motion.span className={className}>{text}</motion.span>;
}

/* ------------------------------ SafeImage ------------------------------ */

/**
 * next/image that never leaves a hole: if the photo fails to load, a themed
 * placeholder takes its place so the layout (and the morph animation) hold.
 */
export function SafeImage({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || "Photo unavailable"}
        className="absolute inset-0 grid place-items-center bg-linear-to-br from-brand-navy-light via-brand-navy to-brand-dark text-accent-champagne/50"
      >
        <HomeIcon className="size-12" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      draggable={false}
      className={`select-none object-cover ${className}`}
    />
  );
}