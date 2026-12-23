"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

interface Closing {
  address: string;
  neighbourhood: string;
  price: string;
}

interface Agent {
  name: string;
  role: string;
  bio: string;
  image: string;
  specialties: string[];
  recentClosings: Closing[];
}

// Swap this out for whichever single agent the page represents.
const AGENT: Agent = {
  name: "Charity Reimer",
  role: "Winnipeg REALTOR® | Winnipeg & rural Manitoba",
  bio: "With a South Eastern Manitoba background, Charity Reimer is committed to serving clients across Manitoba with personalized service and honest guidance. She believes real estate is built on relationships and works to earn the trust and referrals of every client she serves. From first-time buyers to rural properties, investors, and sellers, she brings a thoughtful, personal approach to every real estate journey.",
  image: "/user1.1.png",
  specialties: ["Residential", "Rural Properties", "Agricultural", "Vacant Land", "Hobby Farms", "Acreages", "Waterfront", "Condominiums", "First-Time Buyers"],
  recentClosings: [
    { address: "Listings & Home Sales", neighbourhood: "Winnipeg and rural areas", price: "Service" },
    { address: "First-Time Buyers", neighbourhood: "Clear next steps", price: "Guidance" },
    { address: "Rural Properties", neighbourhood: "Across Manitoba", price: "Knowledge" },
    { address: "Honest Guidance", neighbourhood: "Every decision", price: "Trust" },
  ],
};

export default function AgentSection() {
  return (
    <section id="about" className="relative w-full bg-brand-dark text-bg-ivory py-14 md:py-20 px-6 md:px-12 overflow-hidden">
      {/* Background grid, matched to the rest of the site */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2d3a0a_1px,transparent_1px),linear-gradient(to_bottom,#1f2d3a0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-3 mb-14 md:mb-20"
        >
          <div className="w-6 h-[1px] bg-accent-champagne" />
          <span className="text-accent-champagne text-xs uppercase tracking-[0.25em] font-sans font-semibold">
            About Charity
          </span>
        </motion.div>

        {/* Hero: portrait + identity, asymmetric split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Portrait — tall, name burned into the bottom like a magazine cover */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] w-full">
              <Image
                src={AGENT.image}
                alt={AGENT.name}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority
                className="object-cover object-top grayscale-[0.2] contrast-125 brightness-[0.95] group-hover:brightness-100 group-hover:grayscale-[0.4] transition-all duration-700 ease-out"
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 75% 70% at 50% 35%, transparent 45%, var(--color-brand-dark) 97%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent" />

              {/* Name overlaid on the portrait itself */}
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05] text-bg-ivory">
                  {AGENT.name}
                </h2>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] font-sans text-accent-champagne">
                  {AGENT.role}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Bio + specialties, sits beside the portrait */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="lg:col-span-7 flex flex-col gap-8 pb-2"
          >
            <p className="text-base sm:text-lg font-sans font-light leading-relaxed text-bg-ivory/70 max-w-xl">
              {AGENT.bio}
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] font-sans uppercase tracking-wider">
              {AGENT.specialties.map((spec, i) => (
                <React.Fragment key={spec}>
                  {i > 0 && <span className="text-bg-ivory/25">·</span>}
                  <span className="text-bg-ivory/60">{spec}</span>
                </React.Fragment>
              ))}
            </div>

            <a
              href="#contact"
              className="group inline-flex w-fit items-center gap-2 text-xs uppercase tracking-[0.2em] font-sans font-semibold text-accent-champagne border-b border-accent-champagne/40 pb-1 hover:border-accent-champagne transition-colors"
            >
              Book a Consultation
              <ArrowUpRight
                size={14}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            {/* Signature element — recent closings, styled like an MLS spec sheet.
                Proof rather than aggregates, since the totals already live in the hero. */}
            <div className="pt-2">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-6 h-[1px] bg-accent-champagne" />
                <span className="text-accent-champagne text-xs uppercase tracking-[0.25em] font-sans font-semibold">
                  What Guides My Work
                </span>
              </div>

              <div className="border-t border-white/10">
                {AGENT.recentClosings.map((sale) => (
                  <div
                    key={sale.address}
                    className="grid grid-cols-[1fr_auto] sm:grid-cols-[2fr_1fr_auto] items-baseline gap-x-6 py-3.5 border-b border-white/10"
                  >
                    <span className="font-serif text-base sm:text-lg text-bg-ivory">
                      {sale.address}
                    </span>
                    <span className="hidden sm:block text-xs uppercase tracking-wider font-sans text-bg-ivory/45">
                      {sale.neighbourhood}
                    </span>
                    <span className="text-right text-sm font-sans text-accent-champagne">
                      {sale.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}