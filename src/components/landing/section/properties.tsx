"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion, PanInfo } from "framer-motion";
import {
  Mic,
  Sun,
  Moon,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

interface Property {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  image: string;
  price: string;
  status?: string; // Optional
  specs: {
    size: string;
    beds: string;
    baths: string;
  };
  mls?: string; // Optional
}

const PROPERTIES: Property[] = [
  {
    id: "1",
    number: "01/05",
    title: "Lakeview Condo",
    subtitle: "Spacious modern living with scenic water views in a serene community setting.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
    price: "$419,900",
    status: "Active",
    specs: { size: "1,550 sq ft", beds: "3 Beds", baths: "2 Baths" },
    mls: "202611001",
  },
  {
    id: "2",
    number: "02/05",
    title: "Morris Two-Storey",
    subtitle: "Spacious family home featuring oak cabinetry, heated floors, and a fully fenced yard.",
    image: "/listing/lisitng1.1.png",
    price: "$349,900",
    status: "Active",
    specs: { size: "2,100 sq ft", beds: "5 Beds", baths: "3 Baths" },
    mls: "202621125",
  },
  {
    id: "3",
    number: "03/05",
    title: "John Angus Condo",
    subtitle: "4-bedroom unit with private balcony, primary suite, and fully finished basement.",
    image: "/listing/listing2.1.jpg", // Updated path
    price: "Contact for Price",
    status: "Active", // Added missing status
    specs: { size: "1,200 sq ft", beds: "4 Beds", baths: "3.5 Baths" }, // Updated size
    mls: "202611003", // Added missing MLS
  },
  {
    id: "4",
    number: "04/05",
    title: "Steinbach Bungalow",
    subtitle: "Spectacular bungalow on a 14,520 sq ft lot with heated floors and finished basement.",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop",
    price: "Contact for Price",
    status: "Active", // Added missing status
    specs: { size: "1,652 sq ft", beds: "7 Beds", baths: "3 Baths" },
    mls: "202611004", // Added missing MLS
  },
  {
    id: "5",
    number: "05/05",
    title: "Riverfront Estate",
    subtitle: "Exclusive acreage property offering privacy, mature tree lines, and expansive space.",
    image: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop",
    price: "$625,000",
    status: "Active",
    specs: { size: "2,800 sq ft", beds: "4 Beds", baths: "3 Baths" },
    mls: "202611005",
  },
];

const AUTOPLAY_MS = 4500;

export default function PropertiesCarousel() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [activeTab, setActiveTab] = useState<"residential" | "portfolio">("residential");
  const [isDark, setIsDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const lastIndex = PROPERTIES.length - 1;
  const trackRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (index: number) => setActiveIndex(Math.max(0, Math.min(lastIndex, index))),
    [lastIndex]
  );
  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  // Autoplay — pauses on hover, drag, or when the user has reduced-motion set
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const id = setInterval(() => {
      setActiveIndex((i) => (i >= lastIndex ? 0 : i + 1));
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [isPaused, prefersReducedMotion, lastIndex]);

  // Keyboard navigation when the carousel has focus
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(lastIndex);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    setIsPaused(false);
    const threshold = 70;
    if (info.offset.x < -threshold) next();
    else if (info.offset.x > threshold) prev();
  };

  const dark = isDark;

  return (
    <section
      id="listings"
      className={`relative w-full py-20 px-4 sm:px-8 md:px-12 overflow-hidden selection:bg-accent-champagne selection:text-white transition-colors duration-500 ${
        dark ? "bg-brand-dark text-bg-ivory" : "bg-bg-ivory text-brand-dark"
      }`}
    >
      {/* ---------------- Top Bar ---------------- */}
      <div className="max-w-7xl mx-auto grid grid-cols-[auto_1fr_auto] items-center gap-4 mb-12">
        {/* Hamburger (mobile menu trigger) */}
        <button
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
          className={`sm:hidden p-2 rounded-full border transition-colors ${
            dark
              ? "border-white/15 text-bg-ivory hover:border-accent-champagne/50"
              : "border-bg-stone-dark/30 text-brand-dark hover:border-accent-champagne/50"
          }`}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Centered Brand */}
        <div className="flex items-center justify-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center font-serif font-bold text-sm shrink-0 ${
              dark ? "bg-accent-champagne text-brand-dark" : "bg-brand-navy text-bg-ivory"
            }`}
          >
            C
          </div>
          <span className="font-serif font-bold tracking-tight text-lg">
            Charity Reimer
          </span>
        </div>

        {/* Right controls */}
        <div className="hidden sm:flex items-center gap-5 justify-self-end text-xs uppercase tracking-widest font-sans font-semibold">
          <a href="#contact" className="underline underline-offset-4 decoration-1 hover:text-accent-champagne transition-colors">
            Get in touch
          </a>
          <div
            className={`flex items-center gap-1 p-1 rounded-full border ${
              dark ? "border-white/15 bg-white/5" : "border-bg-stone-dark/30 bg-bg-stone/50"
            }`}
          >
            <button
              aria-label="Light mode"
              onClick={() => setIsDark(false)}
              className={`p-1.5 rounded-full transition-colors ${
                !dark ? "bg-white text-brand-dark shadow-sm" : "text-bg-ivory/50 hover:text-bg-ivory"
              }`}
            >
              <Sun size={14} />
            </button>
            <button
              aria-label="Dark mode"
              onClick={() => setIsDark(true)}
              className={`p-1.5 rounded-full transition-colors ${
                dark ? "bg-brand-navy-light text-accent-champagne shadow-sm" : "text-brand-dark/40 hover:text-brand-dark"
              }`}
            >
              <Moon size={14} />
            </button>
          </div>
        </div>

        {/* Mobile-only placeholder to balance the grid */}
        <div className="sm:hidden" />
      </div>

      {/* Mobile dropdown menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto overflow-hidden sm:hidden -mt-6 mb-8"
          >
            <div
              className={`flex flex-col gap-3 p-4 rounded-2xl border ${
                dark ? "border-white/10 bg-white/5" : "border-bg-stone-dark/20 bg-bg-stone/30"
              }`}
            >
              <a href="#contact" className="text-xs uppercase tracking-widest font-sans font-semibold">
                Get in touch
              </a>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("residential")}
                  className={`px-4 py-1.5 rounded-full text-xs font-sans ${
                    activeTab === "residential"
                      ? "bg-accent-champagne text-brand-dark"
                      : "border border-current/20"
                  }`}
                >
                  Residential &amp; buyers
                </button>
                <button
                  onClick={() => setActiveTab("portfolio")}
                  className={`px-4 py-1.5 rounded-full text-xs font-sans ${
                    activeTab === "portfolio"
                      ? "bg-accent-champagne text-brand-dark"
                      : "border border-current/20"
                  }`}
                >
                  Rural &amp; specialty
                </button>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setIsDark(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs ${!dark ? "bg-white shadow-sm" : "border border-current/20"}`}
                >
                  <Sun size={13} /> Light
                </button>
                <button
                  onClick={() => setIsDark(true)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs ${dark ? "bg-brand-navy-light text-accent-champagne" : "border border-current/20"}`}
                >
                  <Moon size={13} /> Dark
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------------- Heading + Filters ---------------- */}
      <div className="max-w-7xl mx-auto mb-10 flex items-start justify-between gap-6">
        <h2 className="text-4xl sm:text-6xl md:text-7xl font-serif tracking-tight leading-[1.05]">
          Explore <span className="italic font-normal text-accent-champagne">your</span>
          <br />
          possibilities <span className="italic font-normal opacity-80">with Charity</span>
        </h2>

        {/* Stacked filter pills — desktop only, mirrors mobile menu version */}
        <div className="hidden sm:flex flex-col items-end gap-2 pt-2 shrink-0">
          <button
            onClick={() => setActiveTab("residential")}
            className={`px-5 py-1.5 rounded-full text-xs font-sans tracking-wide border transition-all ${
              activeTab === "residential"
                ? "bg-accent-champagne text-brand-dark border-accent-champagne shadow-md"
                : `border-current/20 hover:border-accent-champagne/50 ${dark ? "text-bg-ivory/70" : "text-brand-dark/70"}`
            }`}
          >
            Residential &amp; buyers
          </button>
          <button
            onClick={() => setActiveTab("portfolio")}
            className={`px-5 py-1.5 rounded-full text-xs font-sans tracking-wide border transition-all ${
              activeTab === "portfolio"
                ? "bg-accent-champagne text-brand-dark border-accent-champagne shadow-md"
                : `border-current/20 hover:border-accent-champagne/50 ${dark ? "text-bg-ivory/70" : "text-brand-dark/70"}`
            }`}
          >
            Rural &amp; specialty
          </button>
        </div>
      </div>

      {/* ---------------- Fanned Carousel ---------------- */}
      <div
        className="relative max-w-7xl mx-auto min-h-[520px] sm:min-h-[580px] flex items-center justify-center pt-4 pb-10 select-none"
        role="region"
        aria-roledescription="carousel"
        aria-label="Property types we specialize in"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Prev / Next arrows */}
        <button
          aria-label="Previous property type"
          onClick={prev}
          disabled={activeIndex === 0}
          className={`absolute left-0 sm:-left-4 z-40 p-2.5 rounded-full border shadow-lg transition-all disabled:opacity-0 disabled:pointer-events-none ${
            dark ? "bg-white/10 border-white/20 text-bg-ivory hover:bg-white/20" : "bg-white border-bg-stone-dark/30 text-brand-dark hover:border-accent-champagne"
          }`}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          aria-label="Next property type"
          onClick={next}
          disabled={activeIndex === lastIndex}
          className={`absolute right-0 sm:-right-4 z-40 p-2.5 rounded-full border shadow-lg transition-all disabled:opacity-0 disabled:pointer-events-none ${
            dark ? "bg-white/10 border-white/20 text-bg-ivory hover:bg-white/20" : "bg-white border-bg-stone-dark/30 text-brand-dark hover:border-accent-champagne"
          }`}
        >
          <ChevronRight size={18} />
        </button>

        <motion.div
          ref={trackRef}
          className="relative w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
          drag="x"
          dragElastic={0.15}
          dragConstraints={{ left: 0, right: 0 }}
          onDragStart={() => setIsPaused(true)}
          onDragEnd={handleDragEnd}
        >
          {PROPERTIES.map((property, index) => {
            const offset = index - activeIndex;
            const distance = Math.abs(offset);
            const isActive = index === activeIndex;

            const height = isActive ? 520 : Math.max(340, 520 - distance * 58);
            const grayscale = Math.min(distance * 0.55, 1);
            const brightness = isActive ? 1 : Math.max(0.7, 1 - distance * 0.1);

            return (
              <motion.div
                key={property.id}
                onClick={() => goTo(index)}
                initial={false}
                animate={{
                  x: offset * 175,
                  scale: isActive ? 1.03 : Math.max(0.72, 1 - distance * 0.1),
                  rotate: offset * -3,
                  height,
                  filter: `grayscale(${grayscale}) brightness(${brightness})`,
                  zIndex: PROPERTIES.length - distance,
                  opacity: distance > 3 ? 0 : 1,
                  pointerEvents: distance > 3 ? "none" : "auto",
                }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                aria-current={isActive}
                aria-label={`${property.title}: ${property.subtitle}`}
                className={`absolute w-[240px] sm:w-[300px] md:w-[330px] rounded-[28px] sm:rounded-[32px] overflow-hidden cursor-pointer shadow-2xl border transition-shadow duration-300 ${
                  isActive
                    ? "ring-2 ring-accent-champagne/50 border-white/20 shadow-brand-dark/30"
                    : "border-white/10 hover:brightness-105"
                }`}
              >
                <Image
                  src={property.image}
                  alt={property.title}
                  fill
                  sizes="(max-width: 768px) 60vw, 330px"
                  className="object-cover object-center pointer-events-none"
                  draggable={false}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/15 to-brand-dark/30 pointer-events-none" />

                <span className="absolute top-5 right-5 text-[10px] font-sans uppercase tracking-widest text-white/70 pointer-events-none">
                  {property.number}
                </span>

                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col justify-end text-white pointer-events-none">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-serif tracking-tight mb-1">
                    {property.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs font-sans text-white/80 font-light mb-4 line-clamp-2">
                    {property.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    <span className="text-[10px] font-sans uppercase tracking-wider text-white/90 px-2.5 py-1 rounded-full border border-white/25">
                      {property.specs.size}
                    </span>
                    <span className="text-[10px] font-sans uppercase tracking-wider text-white/90 px-2.5 py-1 rounded-full border border-white/25">
                      {property.specs.beds}
                    </span>
                  </div>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.35 }}
                        className="bg-white/95 backdrop-blur-md rounded-full p-1.5 pl-4 flex items-center justify-between text-brand-dark shadow-xl pointer-events-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-xs font-serif font-bold text-brand-dark">
                          {property.price}
                        </span>
                        <a
                          href="#contact"
                          className="px-4 py-2 bg-brand-dark text-bg-ivory text-[10px] font-sans uppercase tracking-widest rounded-full hover:bg-accent-champagne hover:text-brand-dark transition-colors flex items-center gap-1.5 font-semibold"
                        >
                          Inquire
                          <ArrowUpRight size={12} />
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-2 -mt-2 mb-10">
        {PROPERTIES.map((property, index) => (
          <button
            key={property.id}
            aria-label={`Go to ${property.title}`}
            onClick={() => goTo(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === activeIndex
                ? "w-6 bg-accent-champagne"
                : `w-1.5 ${dark ? "bg-white/25 hover:bg-white/40" : "bg-brand-dark/20 hover:bg-brand-dark/35"}`
            }`}
          />
        ))}
      </div>

      {/* ---------------- Footer Row ---------------- */}
      <div
        className={`max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t ${
          dark ? "border-white/10" : "border-bg-stone-dark/20"
        }`}
      >
        <button
          className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full shadow-lg transition-all group border ${
            dark
              ? "bg-white/5 border-white/15 text-bg-ivory hover:border-accent-champagne"
              : "bg-white border-bg-stone-dark/30 text-brand-dark hover:border-accent-champagne"
          }`}
        >
          <div className="p-1.5 bg-bg-ivory rounded-full text-accent-champagne group-hover:scale-110 transition-transform">
            <Mic size={16} />
          </div>
          <span className="text-xs font-sans font-medium tracking-wide">
            Explore Charity&apos;s services
          </span>
        </button>

        <div className="flex items-center gap-3">
          <p className={`text-xs font-sans max-w-sm leading-relaxed ${dark ? "text-bg-ivory/80" : "text-brand-dark/80"}`}>
            <span className="font-bold font-serif text-sm">Winnipeg Clients</span>{" "}
            From Winnipeg homes to rural Manitoba properties, Charity offers personal guidance for the move ahead.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-full border text-xs font-sans font-semibold uppercase tracking-wider ${
            dark ? "border-white/15 text-bg-ivory/80" : "border-bg-stone-dark/30 text-brand-dark/80"
          }`}>
            Winnipeg &amp; surrounding rural areas
          </div>
        </div>
      </div>
    </section>
  );
}