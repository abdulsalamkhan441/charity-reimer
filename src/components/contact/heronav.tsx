"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS, PHONE_DISPLAY, PHONE_HREF, SOCIALS } from "./herodata";
import {
  CloseIcon,
  InstagramIcon,
  LinkedInIcon,
  MenuIcon,
  PhoneIcon,
  XIcon,
} from "./heroicons";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SOCIAL_ICONS = {
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
  x: XIcon,
} as const;

export default function HeroNav({
  initialActive = "Home",
}: {
  /** Which pill starts highlighted, e.g. "Contact" on the contact page. */
  initialActive?: string;
}) {
  const [active, setActive] = useState<string>(initialActive);
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Lock scroll + close on Escape while the mobile menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const highlighted = hovered ?? active;

  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="absolute inset-x-0 top-0 z-40 px-5 pt-6 sm:px-9 sm:pt-8"
    >
      <motion.div
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
        className="flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full border border-accent-champagne/70 bg-brand-dark/40 font-serif text-sm text-accent-champagne backdrop-blur-md transition-colors duration-300 group-hover:bg-accent-champagne group-hover:text-brand-dark">
            CR
          </span>
          <span className="leading-none">
            <span className="block font-serif text-lg text-bg-ivory">
              Charity Reimer
            </span>
            <span className="mt-1 block text-[0.6rem] uppercase tracking-[0.22em] text-bg-ivory/60">
              Winnipeg REALTOR®
            </span>
          </span>
        </Link>

        {/* Center pill nav (desktop) */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHovered(null)}
          className="hidden items-center gap-1 rounded-full border border-bg-ivory/15 bg-brand-dark/30 p-1.5 backdrop-blur-xl lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isOn = highlighted === item.label;
            return (
              <Link
                key={item.label}
                href={item.href}
                onMouseEnter={() => setHovered(item.label)}
                onClick={() => setActive(item.label)}
                className="relative rounded-full px-4 py-2 text-xs font-medium tracking-wide"
              >
                {isOn && (
                  <motion.span
                    layoutId="hero-nav-pill"
                    className="absolute inset-0 rounded-full bg-bg-ivory"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span
                  className={`relative z-10 transition-colors duration-200 ${
                    isOn ? "text-brand-dark" : "text-bg-ivory/85"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center justify-end gap-2.5">
          <div className="hidden items-center gap-2 md:flex">
            {SOCIALS.map((s) => {
              const Icon = SOCIAL_ICONS[s.icon];
              return (
                <motion.a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.92 }}
                  className="grid size-10 place-items-center rounded-full border border-bg-ivory/20 bg-brand-dark/30 text-bg-ivory backdrop-blur-md transition-colors duration-300 hover:bg-accent-champagne hover:text-brand-dark"
                >
                  <Icon className="size-4" />
                </motion.a>
              );
            })}
          </div>

          <a
            href={PHONE_HREF}
            aria-label={`Call ${PHONE_DISPLAY}`}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-bg-ivory px-3.5 text-xs font-semibold text-brand-dark transition-colors duration-300 hover:bg-accent-champagne sm:px-5"
          >
            <PhoneIcon className="size-4" />
            <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="grid size-11 place-items-center rounded-full border border-bg-ivory/25 bg-brand-dark/30 text-bg-ivory backdrop-blur-md lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>
        </div>
      </motion.div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 5%)" }}
            animate={{ clipPath: "circle(150% at 92% 5%)" }}
            exit={{ clipPath: "circle(0% at 92% 5%)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-50 flex flex-col bg-brand-dark px-6 pb-10 pt-6"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg text-bg-ivory">
                Charity Reimer
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full border border-bg-ivory/25 text-bg-ivory"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>

            <nav className="mt-12 flex flex-1 flex-col gap-1">
              {NAV_ITEMS.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.07, duration: 0.7, ease: EASE }}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      setActive(item.label);
                      setOpen(false);
                    }}
                    className="flex items-baseline justify-between border-b border-bg-ivory/10 py-4 font-serif text-4xl text-bg-ivory transition-colors hover:text-accent-champagne"
                  >
                    {item.label}
                    <span className="font-sans text-xs tracking-widest text-accent-champagne">
                      0{i + 1}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.a
              href={PHONE_HREF}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent-champagne text-sm font-semibold text-brand-dark"
            >
              <PhoneIcon className="size-4" />
              {PHONE_DISPLAY}
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}