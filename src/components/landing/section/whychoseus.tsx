"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Phone,
  CalendarCheck,
  TrendingUp,
  ShieldCheck,
  BadgeCheck,
  HeartHandshake,
} from "lucide-react";

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  linkText?: string;
  linkHref?: string;
}

const FEATURES: Feature[] = [
  {
    icon: TrendingUp,
    title: "Personalized Guidance",
    description:
      "Charity takes time to understand your goals and offers thoughtful guidance tailored to your situation.",
  },
  {
    icon: ShieldCheck,
    title: "Home Valuation Focus",
    description:
      "Get Your Home Valued—start with a conversation about your property and your plans.",
    linkText: "Get valued",
    linkHref: "#contact",
  },
  {
    icon: BadgeCheck,
    title: "A Relationship-First Approach",
    description:
      "Real estate is personal. Charity builds her business through referrals and long-term relationships.",
  },
  {
    icon: HeartHandshake,
    title: "Client-First Service",
    description:
      "Your success is our priority. We provide personalized guidance tailored to your real estate goals.",
    linkText: "learn about Charity",
    linkHref: "#about",
  },
];

export default function WhyUsSection() {
  return (
    <section id="buyers" className="relative w-full bg-brand-dark text-bg-ivory py-14 md:py-20 px-6 md:px-12 overflow-hidden border-white/10">
      <div className="max-w-7xl mx-auto">
        {/* Main 2-Column Architectural Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* LEFT COLUMN: Section Header & Lead Copy */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Eyebrow Label */}
            <motion.div
              initial={{ opacity: 0, x: -15 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 mb-4"
            >
              <span className="text-accent-champagne text-xs uppercase tracking-[0.25em] font-sans font-bold">
                / Why Charity?
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-serif text-bg-ivory tracking-tight leading-[1.1] mb-6"
            >
              The Charity Reimer <br />
              <span className="font-serif italic font-normal text-accent-champagne">
                Difference
              </span>
            </motion.h2>

            {/* Narrative Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-sm font-sans font-light leading-relaxed text-bg-ivory/70 mb-8 max-w-md"
            >
                With personalized service, honest guidance, and a deep commitment to her
                clients, Charity helps families move forward with clarity and confidence.
            </motion.p>

            {/* Action Links */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-6"
            >
              <a
                href="tel:+12049855000"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-sans font-bold text-accent-champagne hover:text-accent-champagne-hover transition-colors group"
              >
                <Phone
                  size={14}
                  className="text-accent-champagne group-hover:scale-110 transition-transform"
                />
                Call Now
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-sans font-bold text-bg-ivory hover:text-accent-champagne transition-colors group"
              >
                <CalendarCheck
                  size={14}
                  className="text-bg-ivory group-hover:text-accent-champagne transition-colors"
                />
                Book a Consultation
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </a>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: 2x2 Feature Grid with Dividers */}
          <div className="lg:col-span-7 relative">
            {/* Subtle Vertical Divider for Large Displays */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
              {FEATURES.map((feature, idx) => {
                const Icon = feature.icon;
                const [before, after] = feature.description.split("—");
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: idx * 0.15 }}
                    className={`flex items-start gap-4 pb-8 md:pb-0 ${idx < 2 ? "md:mb-6" : ""
                    }`}
                  >
                    {/* Dark surface icon badge */}
                    <div className="flex items-center justify-center w-11 h-11 rounded-full bg-brand-navy-dark border border-white/10 text-accent-champagne shrink-0 shadow-sm group-hover:border-accent-champagne/60">
                      <Icon size={20} strokeWidth={1.75} />
                    </div>

                    {/* Content Block */}
                    <div className="flex flex-col">
                      <h3 className="text-lg font-serif font-bold text-bg-ivory mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-xs font-sans text-bg-ivory/70 leading-relaxed font-light">
                        {before}
                        {feature.linkText && (
                          <>
                            —{" "}
                            <a
                              href={feature.linkHref || "#"}
                              className="text-accent-champagne font-medium underline underline-offset-2 hover:text-bg-ivory transition-colors"
                            >
                              {feature.linkText}
                            </a>
                            {after?.replace(feature.linkText, "")}
                          </>
                        )}
                        {!feature.linkText && after ? `—${after}` : null}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}