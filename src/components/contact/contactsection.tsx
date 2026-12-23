"use client";

import type { ComponentType, ReactNode, SVGProps } from "react";
import { motion } from "framer-motion";
import { PHONE_DISPLAY, PHONE_HREF, SOCIALS } from "./herodata";
import { InstagramIcon, LinkedInIcon, PhoneIcon, XIcon } from "./heroicons";
import { PinIcon } from "./propertyicons";
import {
  CONTACT_EMAIL,
  CONTACT_LOCATION,
  DIRECTIONS_LINK,
  SERVICE_AREA,
} from "./contactdata";
import ContactForm from "./contactform";
import { CopyButton, MailIcon, Reveal, SplitWords } from "./contactui";

const SOCIAL_ICONS = { linkedin: LinkedInIcon, instagram: InstagramIcon, x: XIcon } as const;

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

function InfoCard({
  Icon,
  label,
  className = "",
  action,
  children,
}: {
  Icon: Icon;
  label: string;
  className?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`group relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-bg-ivory/10 bg-bg-ivory/[0.03] p-5 transition-colors duration-500 hover:border-accent-champagne/40 hover:bg-bg-ivory/[0.06] ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-accent-champagne/0 blur-2xl transition-colors duration-700 group-hover:bg-accent-champagne/25"
      />
      <div className="relative flex items-start justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-full border border-accent-champagne/40 text-accent-champagne transition-colors duration-500 group-hover:bg-accent-champagne group-hover:text-brand-dark">
          <Icon className="size-[18px]" />
        </span>
        {action}
      </div>
      <div className="relative min-w-0">
        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-bg-ivory/50">{label}</p>
        <div className="mt-2">{children}</div>
      </div>
    </motion.div>
  );
}

const linkCls =
  "block break-words text-base font-medium text-bg-ivory transition-colors hover:text-accent-champagne focus-visible:outline-2 focus-visible:outline-accent-champagne sm:text-[1.05rem]";

export default function ContactSection() {
  return (
    <section
      id="contact-info"
      className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-28"
    >
      {/* left */}
      <div>
        <Reveal y={16} className="flex items-center gap-4">
          <span className="h-px w-10 bg-accent-champagne" />
          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-accent-champagne">
            Get in touch
          </span>
        </Reveal>

        <h2 className="mt-6 font-serif text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[1.04] tracking-tight text-bg-ivory">
          <SplitWords
            inView
            words={[
              { t: "Let\u2019s" },
              { t: "talk" },
              { t: "about" },
              { t: "your" },
              { t: "next", accent: true },
              { t: "move.", accent: true },
            ]}
          />
        </h2>

        <Reveal delay={0.15} className="mt-6 max-w-md">
          <p className="text-sm leading-relaxed text-bg-ivory/70 sm:text-base">
            Whether you&apos;re buying, selling, or just curious what your home is worth, Charity offers personal,
            honest guidance across Winnipeg and surrounding rural areas.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <Reveal delay={0.05}>
            <InfoCard Icon={PhoneIcon} label="Call" action={<CopyButton value={PHONE_DISPLAY} label="phone number" />}>
              <a href={PHONE_HREF} className={linkCls}>
                {PHONE_DISPLAY}
              </a>
            </InfoCard>
          </Reveal>

          <Reveal delay={0.12}>
            <InfoCard Icon={PinIcon} label="Based in">
              <a href={DIRECTIONS_LINK} target="_blank" rel="noopener noreferrer" className={linkCls}>
                {CONTACT_LOCATION}
              </a>
              <p className="mt-1 text-xs text-bg-ivory/55">{SERVICE_AREA}</p>
            </InfoCard>
          </Reveal>

          <Reveal delay={0.19} className="sm:col-span-2">
            <InfoCard Icon={MailIcon} label="Email" action={<CopyButton value={CONTACT_EMAIL} label="email address" />}>
              <a href={`mailto:${CONTACT_EMAIL}`} className={linkCls}>
                {CONTACT_EMAIL}
              </a>
            </InfoCard>
          </Reveal>

          <Reveal delay={0.26} className="sm:col-span-2">
            <div className="flex items-center justify-between gap-4 rounded-3xl border border-bg-ivory/10 bg-bg-ivory/[0.03] p-5">
              <div>
                <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-bg-ivory/50">Follow along</p>
                <p className="mt-2 text-sm text-bg-ivory/70">Listings, tips and local market notes.</p>
              </div>
              <div className="flex gap-2">
                {SOCIALS.map((s) => {
                  const Icon = SOCIAL_ICONS[s.icon];
                  return (
                    <motion.a
                      key={s.label}
                      href={s.href}
                      aria-label={s.label}
                      target={s.href.startsWith("http") ? "_blank" : undefined}
                      rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.9 }}
                      className="grid size-11 place-items-center rounded-full border border-bg-ivory/20 text-bg-ivory transition-colors duration-300 hover:border-accent-champagne hover:bg-accent-champagne hover:text-brand-dark"
                    >
                      <Icon className="size-4" />
                    </motion.a>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* right */}
      <Reveal delay={0.1} y={40}>
        <ContactForm />
      </Reveal>
    </section>
  );
}