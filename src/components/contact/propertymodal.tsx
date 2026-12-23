"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo, type Variants } from "framer-motion";
import { PHONE_DISPLAY, PHONE_HREF } from "./herodata";
import { ArrowUpRightIcon, CloseIcon, PhoneIcon } from "./heroicons";
import {
  AlertIcon,
  AreaIcon,
  BathIcon,
  BedIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  HomeIcon,
  PinIcon,
  SendIcon,
  TreeIcon,
  VideoIcon,
} from "./propertyicons";
import {
  TIME_SLOTS,
  type Property,
  type TourRequest,
  type ViewMode,
} from "./proepertydata";
import {
  AnimatedNumber,
  SafeImage,
  formatCAD,
  formatNumber,
  monthlyPayment,
} from "./propertyui";
import { SOFT } from "./propertycard";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Tab = "tour" | "payments";
type Status = "idle" | "sending" | "sent" | "error";
type FormState = { name: string; phone: string; email: string; note: string };

type Props = {
  property: Property;
  onClose: () => void;
  /** Wire this to your API / CRM. Throw or reject to show the error state. */
  onSubmitTour?: (request: TourRequest) => Promise<void>;
};

/* -------------------------------- helpers -------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function buildDays(count = 8) {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i + 1);
    return {
      iso: toISO(d),
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
      day: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
    };
  });
}

function longDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function parseTime(t: string) {
  const [hm, ap] = t.split(" ");
  const [hh, mm] = hm.split(":").map(Number);
  let h = hh;
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return { h, min: mm };
}

function downloadICS(req: TourRequest, property: Property) {
  const [y, m, d] = req.date.split("-").map(Number);
  const { h, min } = parseTime(req.time);
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(
      dt.getHours(),
    )}${pad(dt.getMinutes())}00`;
  const start = new Date(y, m - 1, d, h, min);
  const end = new Date(y, m - 1, d, h, min + 45);
  const esc = (s: string) =>
    s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Charity Reimer//Viewing//EN",
    "BEGIN:VEVENT",
    `UID:${property.id}-${req.date}-${pad(h)}${pad(min)}@charityreimer`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(`Property viewing — ${property.title}`)}`,
    `LOCATION:${esc(property.location)}`,
    `DESCRIPTION:${esc(`${req.mode} with Charity Reimer. Questions? ${PHONE_DISPLAY}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `viewing-${property.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ----------------------------- small UI parts ----------------------------- */

const INPUT =
  "h-12 w-full rounded-2xl border border-bg-ivory/12 bg-brand-dark/40 px-4 text-sm text-bg-ivory outline-none transition placeholder:text-bg-ivory/35 focus:border-accent-champagne focus:ring-2 focus:ring-accent-champagne/30";

const RANGE =
  "mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent-champagne/50 " +
  "[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-dark [&::-webkit-slider-thumb]:bg-accent-champagne " +
  "[&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-brand-dark [&::-moz-range-thumb]:bg-accent-champagne";

function Label({ children, htmlFor, id }: { children: React.ReactNode; htmlFor?: string; id?: string }) {
  return (
    <label
      id={id}
      htmlFor={htmlFor}
      className="mb-2.5 block text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-bg-ivory/60"
    >
      {children}
    </label>
  );
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent-champagne ${
        selected
          ? "border-accent-champagne bg-accent-champagne text-brand-dark"
          : "border-bg-ivory/15 bg-bg-ivory/5 text-bg-ivory/80 hover:border-bg-ivory/40"
      }`}
    >
      {children}
    </button>
  );
}

function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-accent-champagne">
      <AlertIcon className="size-3.5 shrink-0" />
      {children}
    </p>
  );
}

function Range({
  id,
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-xs font-medium text-bg-ivory/75">
          {label}
        </label>
        <span className="font-serif text-lg text-bg-ivory">{valueLabel}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={RANGE}
        style={{
          background: `linear-gradient(to right, var(--color-accent-champagne) ${pct}%, color-mix(in oklab, var(--color-bg-ivory) 15%, transparent) ${pct}%)`,
        }}
      />
    </div>
  );
}

const panelSwap = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.32, ease: EASE },
};

const slide: Variants = {
  enter: (d: number) => ({ x: d >= 0 ? "100%" : "-100%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d >= 0 ? "-35%" : "35%", opacity: 0 }),
};

/* ------------------------------ success ticket ------------------------------ */

const CONFETTI = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const dist = 54 + (i % 3) * 16;
  return {
    x: Math.cos(a) * dist,
    y: Math.sin(a) * dist,
    cls: i % 3 === 0 ? "bg-accent-champagne" : i % 3 === 1 ? "bg-bg-ivory" : "bg-accent-sage",
  };
});

function TourSuccess({
  request,
  property,
  onAnother,
  onClose,
}: {
  request: TourRequest;
  property: Property;
  onAnother: () => void;
  onClose: () => void;
}) {
  const first = request.name.trim().split(" ")[0];
  return (
    <motion.div {...panelSwap} className="flex flex-1 flex-col px-6 pb-8 pt-8 lg:min-h-0 lg:overflow-y-auto lg:px-8">
      <div className="relative mx-auto grid size-20 place-items-center">
        {CONFETTI.map((c, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: c.x, y: c.y, scale: [0, 1, 0.5], opacity: [1, 1, 0] }}
            transition={{ duration: 1, delay: 0.35, ease: "easeOut" }}
            className={`absolute left-1/2 top-1/2 size-1.5 rounded-full ${c.cls}`}
          />
        ))}
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
          className="grid size-20 place-items-center rounded-full bg-accent-champagne text-brand-dark"
        >
          <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <motion.path
              d="M5 12.5 10 17.5 19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.35, ease: EASE }}
            />
          </svg>
        </motion.span>
      </div>

      <h4 className="mt-6 text-center font-serif text-3xl text-bg-ivory">Request received</h4>
      <p role="status" className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-bg-ivory/65">
        Thanks{first ? `, ${first}` : ""}. We&apos;ll confirm your viewing within one working day.
      </p>

      {/* ticket */}
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
        className="relative mt-8 overflow-hidden rounded-3xl border border-bg-ivory/12 bg-brand-dark/45"
      >
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-accent-champagne">
              Private viewing
            </p>
            <p className="mt-2 font-serif text-xl leading-tight text-bg-ivory">{property.title}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-bg-ivory/55">
              <PinIcon className="size-3.5" />
              {property.location}
            </p>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-accent-champagne/50 text-accent-champagne">
            <HomeIcon className="size-4" />
          </span>
        </div>
        <div className="border-t border-dashed border-bg-ivory/20" />
        <dl className="grid grid-cols-3 gap-3 p-5 text-xs">
          <div>
            <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-bg-ivory/45">Date</dt>
            <dd className="mt-1.5 font-medium text-bg-ivory">{longDate(request.date)}</dd>
          </div>
          <div>
            <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-bg-ivory/45">Time</dt>
            <dd className="mt-1.5 font-medium text-bg-ivory">{request.time}</dd>
          </div>
          <div>
            <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-bg-ivory/45">Format</dt>
            <dd className="mt-1.5 font-medium text-bg-ivory">{request.mode}</dd>
          </div>
        </dl>
      </motion.div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => downloadICS(request, property)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent-champagne text-sm font-semibold text-brand-dark transition-colors hover:bg-accent-champagne-hover"
        >
          <CalendarIcon className="size-4" />
          Add to calendar
        </button>
        <button
          type="button"
          onClick={onAnother}
          className="inline-flex h-12 items-center justify-center rounded-full border border-bg-ivory/20 text-sm font-medium text-bg-ivory transition-colors hover:border-bg-ivory/50"
        >
          Book another time
        </button>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mx-auto mt-5 text-xs text-bg-ivory/55 underline-offset-4 hover:text-accent-champagne hover:underline"
      >
        Back to all properties
      </button>
    </motion.div>
  );
}

/* --------------------------------- modal --------------------------------- */

export default function PropertyModal({ property, onClose, onSubmitTour }: Props) {
  const titleId = useId();
  const uid = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const n = property.images.length;

  // gallery
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(0);
  const paginate = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((i) => (i + d + n) % n);
    },
    [n],
  );
  const goTo = (i: number) => {
    setDir(i >= index ? 1 : -1);
    setIndex(i);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -500) paginate(1);
    else if (info.offset.x > 70 || info.velocity.x > 500) paginate(-1);
  };

  // tabs + tour form
  const [tab, setTab] = useState<Tab>("tour");
  const days = useMemo(() => buildDays(), []);
  const [mode, setMode] = useState<ViewMode>("In person");
  const [dayIso, setDayIso] = useState(days[0].iso);
  const [time, setTime] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ name: "", phone: "", email: "", note: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState<TourRequest | null>(null);
  const [shake, setShake] = useState(0);

  // payments
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const { down, loan, payment, totalInterest } = useMemo(() => {
    const d = (property.price * downPct) / 100;
    const l = property.price - d;
    const p = monthlyPayment(l, rate, years);
    return { down: d, loan: l, payment: p, totalInterest: Math.max(0, p * years * 12 - l) };
  }, [property.price, downPct, rate, years]);
  const principalShare = (loan / (loan + totalInterest || 1)) * 100;

  const setField =
    (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [k]: e.target.value }));
      if (errors[k] || errors.contact) setErrors((x) => ({ ...x, [k]: "", contact: "" }));
    };

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please add your name";
    const hasEmail = form.email.trim().length > 0;
    const hasPhone = form.phone.trim().length > 0;
    if (!hasEmail && !hasPhone) e.contact = "Add a phone number or email so we can confirm";
    if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = "That email doesn't look right";
    if (hasPhone && form.phone.replace(/\D/g, "").length < 10) e.phone = "That phone number looks short";
    if (!time) e.time = "Pick a time that works for you";
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (status === "sending") return;
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      setShake((s) => s + 1);
      return;
    }
    const payload: TourRequest = {
      propertyId: property.id,
      propertyTitle: property.title,
      mode,
      date: dayIso,
      time: time as string,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      note: form.note.trim(),
    };
    setStatus("sending");
    try {
      if (onSubmitTour) await onSubmitTour(payload);
      else await new Promise((r) => setTimeout(r, 1300)); // demo delay
      setSubmitted(payload);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const bookAnother = () => {
    setStatus("idle");
    setSubmitted(null);
    setTime(null);
    setForm((f) => ({ ...f, note: "" }));
  };

  // lock page scroll, move focus in, restore focus on close
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    const prevPad = document.body.style.paddingRight;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPad;
      prevFocus?.focus?.();
    };
  }, []);

  // keyboard: Esc, ← →, focus trap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      const t = e.target as HTMLElement | null;
      const typing = !!t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
      if (!typing && e.key === "ArrowRight") paginate(1);
      if (!typing && e.key === "ArrowLeft") paginate(-1);

      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, paginate]);

  const closeBtn =
    "grid size-10 place-items-center rounded-full border border-bg-ivory/20 bg-brand-dark/60 text-bg-ivory backdrop-blur-md transition-colors hover:border-accent-champagne hover:text-accent-champagne";

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      initial={false}
    >
      {/* backdrop */}
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 bg-brand-dark/80 backdrop-blur-md"
      />

      {/* panel */}
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
        transition={{ duration: 0.35 }}
        className="relative grid h-[100svh] w-full max-w-6xl overflow-y-auto bg-brand-navy-dark shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] outline-none [scrollbar-width:thin] max-lg:border max-lg:border-bg-ivory/10 sm:h-auto sm:max-h-[92svh] sm:rounded-arch lg:h-[min(92svh,54rem)] lg:grid-cols-[1.08fr_1fr] lg:grid-rows-[minmax(0,1fr)] lg:overflow-visible lg:bg-transparent"
      >
        {/* mobile close (sticks while scrolling) */}
        <div className="sticky top-0 z-30 h-0 lg:hidden">
          <button type="button" onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 ${closeBtn}`}>
            <CloseIcon className="size-4" />
          </button>
        </div>

        {/* ------------------------------ LEFT ------------------------------ */}
        <div className="flex flex-col bg-brand-navy-dark lg:min-h-0 lg:rounded-l-arch lg:border lg:border-r-0 lg:border-bg-ivory/10">
          {/* gallery — shared element with the card's arch photo */}
          <motion.div
            layoutId={`prop-img-${property.id}`}
            style={{ borderRadius: SOFT }}
            className="relative m-3 aspect-[16/11] shrink-0 overflow-hidden bg-brand-navy lg:aspect-auto lg:basis-[46%]"
          >
            <motion.div layout className="absolute inset-0">
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={index}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.55, ease: EASE }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={onDragEnd}
                  className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
                >
                  <SafeImage
                    src={property.images[index]}
                    alt={`${property.title} — photo ${index + 1} of ${n}`}
                    sizes="(min-width:1024px) 55vw, 100vw"
                    priority={index === 0}
                  />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-dark/70 via-transparent to-brand-dark/30" />

              {/* tags */}
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-bg-ivory/25 bg-brand-dark/60 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bg-ivory backdrop-blur-md">
                  {property.category}
                </span>
                <span className="rounded-full bg-accent-champagne px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-brand-dark">
                  {property.status}
                </span>
              </div>

              {/* arrows */}
              <button
                type="button"
                onClick={() => paginate(-1)}
                aria-label="Previous photo"
                className={`absolute left-4 top-1/2 -translate-y-1/2 ${closeBtn}`}
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => paginate(1)}
                aria-label="Next photo"
                className={`absolute right-4 top-1/2 -translate-y-1/2 ${closeBtn}`}
              >
                <ChevronRightIcon className="size-4" />
              </button>

              {/* thumbs + counter */}
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
                <span className="rounded-full border border-bg-ivory/20 bg-brand-dark/60 px-3 py-1.5 text-[0.65rem] font-medium tracking-widest text-bg-ivory backdrop-blur-md">
                  {index + 1} / {n}
                </span>
                <div className="flex gap-2">
                  {property.images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={i === index}
                      className={`relative h-10 w-14 overflow-hidden rounded-lg border-2 bg-brand-navy transition-all duration-300 ${
                        i === index
                          ? "border-accent-champagne opacity-100"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <SafeImage key={src} src={src} alt="" sizes="60px" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* details */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
            className="flex-1 space-y-8 px-6 pb-8 pt-3 lg:min-h-0 lg:overflow-y-auto lg:px-8 [scrollbar-width:thin]"
          >
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.66rem] font-semibold uppercase tracking-[0.2em]">
                <span className="text-accent-champagne">{property.region}</span>
                <span className="inline-flex items-center gap-1.5 text-bg-ivory/55">
                  <PinIcon className="size-3.5" />
                  {property.location}
                </span>
              </div>
              <h2 id={titleId} className="mt-3 font-serif text-3xl leading-[1.1] text-bg-ivory sm:text-4xl">
                {property.title}
              </h2>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="font-serif text-3xl text-accent-champagne">{formatCAD(property.price)}</p>
                <button
                  type="button"
                  onClick={() => setTab("payments")}
                  className="text-xs text-bg-ivory/60 underline-offset-4 transition-colors hover:text-accent-champagne hover:underline"
                >
                  ≈ {formatCAD(payment)}/mo · see payments
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-bg-ivory/70">{property.blurb}</p>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { Icon: BedIcon, label: "Bedrooms", value: String(property.beds) },
                { Icon: BathIcon, label: "Bathrooms", value: String(property.baths) },
                { Icon: AreaIcon, label: "Sq ft", value: formatNumber(property.sqft) },
                { Icon: CalendarIcon, label: "Built", value: String(property.yearBuilt) },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="rounded-2xl border border-bg-ivory/10 bg-bg-ivory/5 p-3.5">
                  <Icon className="size-4 text-accent-champagne" />
                  <dd className="mt-2.5 font-serif text-xl text-bg-ivory">{value}</dd>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-bg-ivory/50">{label}</dt>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-bg-ivory/60">
                What stands out
              </h3>
              <ul className="mt-4 space-y-3">
                {property.highlights.map((h, i) => (
                  <motion.li
                    key={h}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.5 + i * 0.08 }}
                    className="flex items-start gap-3 text-sm text-bg-ivory/85"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent-champagne/15 text-accent-champagne">
                      <CheckIcon className="size-3" />
                    </span>
                    {h}
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full border border-bg-ivory/12 text-accent-champagne">
                  <TreeIcon className="size-4" />
                </span>
                <div>
                  <p className="text-[0.62rem] uppercase tracking-[0.16em] text-bg-ivory/50">Lot</p>
                  <p className="text-sm font-medium text-bg-ivory">{property.lot}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full border border-bg-ivory/12 text-accent-champagne">
                  <HomeIcon className="size-4" />
                </span>
                <div>
                  <p className="text-[0.62rem] uppercase tracking-[0.16em] text-bg-ivory/50">Property type</p>
                  <p className="text-sm font-medium text-bg-ivory">{property.category}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-bg-ivory/60">
                What happens next
              </h3>
              <ol className="mt-4 space-y-3">
                {[
                  "Charity reviews your request",
                  "We confirm your time within one working day",
                  "You tour the home, in person or on video",
                ].map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-sm text-bg-ivory/80">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-champagne text-[0.65rem] font-bold text-brand-dark">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        </div>

        {/* ------------------------------ RIGHT ------------------------------ */}
        <div className="relative flex flex-col border-t border-bg-ivory/10 bg-brand-navy lg:min-h-0 lg:rounded-r-arch lg:border lg:border-t lg:bg-brand-navy">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`absolute right-5 top-5 z-20 hidden lg:grid ${closeBtn}`}
          >
            <CloseIcon className="size-4" />
          </button>

          <div className="px-6 pt-7 lg:px-8 lg:pt-8">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-accent-champagne">
              Private viewing
            </p>
            <motion.h3
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mt-2 pr-12 font-serif text-3xl leading-tight text-bg-ivory"
            >
              {tab === "tour" ? "Book a private tour" : "Estimate your payments"}
            </motion.h3>

            <div
              role="tablist"
              aria-label="Viewing options"
              className="mt-5 inline-flex rounded-full border border-bg-ivory/10 bg-brand-dark/40 p-1"
            >
              {(
                [
                  ["tour", "Book a tour"],
                  ["payments", "Payments"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className="relative rounded-full px-5 py-2 text-xs font-semibold"
                >
                  {tab === key && (
                    <motion.span
                      layoutId="modal-tab-pill"
                      className="absolute inset-0 rounded-full bg-accent-champagne"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={`relative z-10 transition-colors ${tab === key ? "text-brand-dark" : "text-bg-ivory/70"}`}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {tab === "payments" ? (
              <motion.div key="payments" {...panelSwap} className="flex flex-1 flex-col lg:min-h-0">
                <div className="flex-1 space-y-7 px-6 py-6 lg:min-h-0 lg:overflow-y-auto lg:px-8 [scrollbar-width:thin]">
                  <Range
                    id={`${uid}-down`}
                    label={`Down payment · ${formatCAD(down)}`}
                    valueLabel={`${downPct}%`}
                    min={5}
                    max={50}
                    step={1}
                    value={downPct}
                    onChange={setDownPct}
                  />
                  <Range
                    id={`${uid}-rate`}
                    label="Interest rate"
                    valueLabel={`${rate.toFixed(2)}%`}
                    min={2}
                    max={8}
                    step={0.05}
                    value={rate}
                    onChange={setRate}
                  />
                  <div role="radiogroup" aria-label="Amortization">
                    <Label>Amortization</Label>
                    <div className="flex flex-wrap gap-2">
                      {[15, 20, 25, 30].map((y) => (
                        <Chip key={y} selected={years === y} onClick={() => setYears(y)}>
                          {y} years
                        </Chip>
                      ))}
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-3xl border border-bg-ivory/12 bg-brand-dark/45 p-6">
                    <span className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent-champagne/20 blur-3xl" />
                    <p className="relative text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-bg-ivory/55">
                      Estimated monthly payment
                    </p>
                    <p className="relative mt-3 font-serif text-5xl leading-none text-bg-ivory sm:text-6xl">
                      <AnimatedNumber value={payment} format={formatCAD} />
                      <span className="ml-1 text-lg text-accent-champagne">/mo</span>
                    </p>
                    <p className="relative mt-2 text-xs text-bg-ivory/55">
                      Principal &amp; interest · {years}-year amortization
                    </p>

                    <div className="relative mt-6 flex h-3 overflow-hidden rounded-full bg-bg-ivory/10">
                      <motion.div
                        className="h-full bg-accent-champagne"
                        animate={{ width: `${principalShare}%` }}
                        transition={{ type: "spring", stiffness: 120, damping: 22 }}
                      />
                      <motion.div
                        className="h-full bg-accent-sage"
                        animate={{ width: `${100 - principalShare}%` }}
                        transition={{ type: "spring", stiffness: 120, damping: 22 }}
                      />
                    </div>
                    <dl className="relative mt-4 grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <dt className="flex items-center gap-2 text-bg-ivory/55">
                          <span className="size-2 rounded-full bg-accent-champagne" />
                          Mortgage amount
                        </dt>
                        <dd className="mt-1 font-serif text-lg text-bg-ivory">{formatCAD(loan)}</dd>
                      </div>
                      <div>
                        <dt className="flex items-center gap-2 text-bg-ivory/55">
                          <span className="size-2 rounded-full bg-accent-sage" />
                          Interest over {years} yrs
                        </dt>
                        <dd className="mt-1 font-serif text-lg text-bg-ivory">{formatCAD(totalInterest)}</dd>
                      </div>
                    </dl>
                  </div>

                  <p className="text-[0.7rem] leading-relaxed text-bg-ivory/45">
                    Estimate only, not a mortgage offer. Uses Canadian semi-annual compounding and excludes property
                    tax, insurance, closing costs and mortgage default insurance.
                  </p>
                </div>

                <div className="border-t border-bg-ivory/10 bg-brand-navy/90 px-6 max-lg:sticky max-lg:bottom-0 max-lg:z-20 py-4 backdrop-blur-xl lg:px-8">
                  <button
                    type="button"
                    onClick={() => setTab("tour")}
                    className="group flex h-14 w-full items-center justify-between rounded-full bg-accent-champagne pl-6 pr-2 text-sm font-semibold text-brand-dark transition-colors hover:bg-accent-champagne-hover"
                  >
                    Book a tour instead
                    <span className="grid size-10 place-items-center rounded-full bg-brand-dark text-accent-champagne">
                      <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover:rotate-45" />
                    </span>
                  </button>
                </div>
              </motion.div>
            ) : status === "sent" && submitted ? (
              <TourSuccess
                key="success"
                request={submitted}
                property={property}
                onAnother={bookAnother}
                onClose={onClose}
              />
            ) : (
              <motion.form
                key="form"
                {...panelSwap}
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-1 flex-col lg:min-h-0"
              >
                <div className="flex-1 space-y-6 px-6 py-6 lg:min-h-0 lg:overflow-y-auto lg:px-8 [scrollbar-width:thin]">
                  <div role="radiogroup" aria-labelledby={`${uid}-mode`}>
                    <Label id={`${uid}-mode`}>How would you like to view?</Label>
                    <div className="flex flex-wrap gap-2">
                      <Chip selected={mode === "In person"} onClick={() => setMode("In person")}>
                        <HomeIcon className="size-3.5" />
                        In person
                      </Chip>
                      <Chip selected={mode === "Video tour"} onClick={() => setMode("Video tour")}>
                        <VideoIcon className="size-3.5" />
                        Video tour
                      </Chip>
                      <Chip selected={mode === "No preference"} onClick={() => setMode("No preference")}>
                        No preference
                      </Chip>
                    </div>
                  </div>

                  <div role="radiogroup" aria-labelledby={`${uid}-day`}>
                    <Label id={`${uid}-day`}>Pick a day</Label>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                      {days.map((d) => {
                        const on = d.iso === dayIso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            aria-label={longDate(d.iso)}
                            onClick={() => setDayIso(d.iso)}
                            className="relative flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-bg-ivory/12 bg-bg-ivory/5 transition-colors hover:border-bg-ivory/40 focus-visible:outline-2 focus-visible:outline-accent-champagne"
                          >
                            {on && (
                              <motion.span
                                layoutId="modal-day-pill"
                                className="absolute inset-0 rounded-2xl bg-accent-champagne"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              />
                            )}
                            <span className={`relative z-10 text-[0.6rem] font-semibold uppercase tracking-[0.16em] ${on ? "text-brand-dark/70" : "text-bg-ivory/55"}`}>
                              {d.weekday}
                            </span>
                            <span className={`relative z-10 font-serif text-2xl leading-none ${on ? "text-brand-dark" : "text-bg-ivory"}`}>
                              {d.day}
                            </span>
                            <span className={`relative z-10 text-[0.6rem] uppercase tracking-[0.12em] ${on ? "text-brand-dark/70" : "text-bg-ivory/55"}`}>
                              {d.month}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div role="radiogroup" aria-labelledby={`${uid}-time`}>
                    <Label id={`${uid}-time`}>Pick a time</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {TIME_SLOTS.map((t) => (
                        <Chip
                          key={t}
                          selected={time === t}
                          onClick={() => {
                            setTime(t);
                            if (errors.time) setErrors((x) => ({ ...x, time: "" }));
                          }}
                        >
                          <ClockIcon className="size-3.5" />
                          {t}
                        </Chip>
                      ))}
                    </div>
                    <ErrorText>{errors.time}</ErrorText>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor={`${uid}-name`}>Your name</Label>
                      <input
                        id={`${uid}-name`}
                        value={form.name}
                        onChange={setField("name")}
                        autoComplete="name"
                        placeholder="Your full name"
                        aria-invalid={!!errors.name}
                        className={`${INPUT} ${errors.name ? "border-accent-champagne" : ""}`}
                      />
                      <ErrorText>{errors.name}</ErrorText>
                    </div>
                    <div>
                      <Label htmlFor={`${uid}-phone`}>Phone (optional)</Label>
                      <input
                        id={`${uid}-phone`}
                        value={form.phone}
                        onChange={setField("phone")}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="Your phone number"
                        aria-invalid={!!errors.phone || !!errors.contact}
                        className={`${INPUT} ${errors.phone || errors.contact ? "border-accent-champagne" : ""}`}
                      />
                      <ErrorText>{errors.phone}</ErrorText>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor={`${uid}-email`}>Email address</Label>
                    <input
                      id={`${uid}-email`}
                      value={form.email}
                      onChange={setField("email")}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="Your email address"
                      aria-invalid={!!errors.email || !!errors.contact}
                      className={`${INPUT} ${errors.email || errors.contact ? "border-accent-champagne" : ""}`}
                    />
                    <ErrorText>{errors.email || errors.contact}</ErrorText>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between">
                      <Label htmlFor={`${uid}-note`}>Anything else? (optional)</Label>
                      <span className="mb-2.5 text-[0.68rem] text-bg-ivory/45" aria-live="off">
                        {form.note.length}/500
                      </span>
                    </div>
                    <textarea
                      id={`${uid}-note`}
                      value={form.note}
                      onChange={setField("note")}
                      maxLength={500}
                      rows={3}
                      placeholder="Questions, timing, accessibility needs…"
                      className={`${INPUT} h-auto resize-none py-3 leading-relaxed`}
                    />
                  </div>
                </div>

                <div className="border-t border-bg-ivory/10 bg-brand-navy/90 px-6 max-lg:sticky max-lg:bottom-0 max-lg:z-20 pb-4 pt-4 backdrop-blur-xl lg:px-8">
                  {status === "error" && (
                    <p role="alert" className="mb-3 flex items-start gap-2 text-xs text-accent-champagne">
                      <AlertIcon className="mt-0.5 size-3.5 shrink-0" />
                      We couldn&apos;t send that just now. Please try again or call {PHONE_DISPLAY}.
                    </p>
                  )}
                  <motion.div key={shake} animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : undefined} transition={{ duration: 0.4 }}>
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="group flex h-14 w-full items-center justify-between rounded-full bg-accent-champagne pl-6 pr-2 text-sm font-semibold text-brand-dark transition-colors hover:bg-accent-champagne-hover disabled:cursor-wait disabled:opacity-90"
                    >
                      {status === "sending" ? "Sending…" : "Request this viewing"}
                      <span className="grid size-10 place-items-center rounded-full bg-brand-dark text-accent-champagne">
                        {status === "sending" ? (
                          <span className="size-4 animate-spin rounded-full border-2 border-accent-champagne/30 border-t-accent-champagne" />
                        ) : (
                          <SendIcon className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        )}
                      </span>
                    </button>
                  </motion.div>
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[0.7rem] text-bg-ivory/55">
                    <span className="inline-flex items-center gap-1.5">
                      <ClockIcon className="size-3.5" />
                      We reply within one working day
                    </span>
                    <a href={PHONE_HREF} className="inline-flex items-center gap-1.5 transition-colors hover:text-accent-champagne">
                      <PhoneIcon className="size-3.5" />
                      {PHONE_DISPLAY}
                    </a>
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}