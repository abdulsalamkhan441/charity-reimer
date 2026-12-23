"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
} from "framer-motion";
import { PHONE_DISPLAY, PHONE_HREF } from "./herodata";
import { PhoneIcon } from "./heroicons";
import { AlertIcon, ClockIcon, SendIcon } from "./propertyicons";
import { MESSAGE_MAX, REPLY_PROMISE, SUBJECTS } from "./contactdata";
import { validateContact, type ContactValues } from "./contactvalidation";
import { EASE } from "./contactui";

export type ContactPayload = ContactValues & { company: string };

type Props = {
  /** Where the form POSTs JSON. Ignored if you pass onSubmit. */
  endpoint?: string;
  /** Full control: send it wherever you like. Throw to show the error state. */
  onSubmit?: (payload: ContactPayload) => Promise<void>;
};

type Status = "idle" | "sending" | "sent" | "error";
type Key = keyof ContactValues;

const EMPTY: ContactValues = { name: "", email: "", phone: "", subject: "", message: "" };

/* ------------------------------ field error ------------------------------ */

function FieldError({ id, children }: { id: string; children?: string }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="overflow-hidden"
        >
          <span className="flex items-center gap-1.5 pt-2 text-xs text-accent-champagne">
            <AlertIcon className="size-3.5 shrink-0" />
            {children}
          </span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ----------------------------- floating field ----------------------------- */

type FieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  error?: string;
  type?: string;
  inputMode?: "text" | "email" | "tel";
  autoComplete?: string;
  multiline?: boolean;
  maxLength?: number;
  rows?: number;
};

function FloatingField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  inputMode,
  autoComplete,
  multiline,
  maxLength,
  rows = 4,
}: FieldProps) {
  const errId = `${id}-err`;
  const shared = {
    id,
    name,
    value,
    placeholder: " ",
    onBlur,
    autoComplete,
    maxLength,
    "aria-invalid": !!error,
    "aria-describedby": error ? errId : undefined,
    className:
      "peer block w-full bg-transparent pb-3 pt-7 text-[0.95rem] text-bg-ivory outline-none placeholder:text-transparent",
  };

  return (
    <div>
      <div
        className={`relative border-b transition-colors duration-300 ${
          error ? "border-accent-champagne" : "border-bg-ivory/20 hover:border-bg-ivory/40"
        }`}
      >
        {multiline ? (
          <textarea
            {...shared}
            rows={rows}
            onChange={(e) => onChange(e.target.value)}
            className={`${shared.className} resize-none leading-relaxed`}
          />
        ) : (
          <input
            {...shared}
            type={type}
            inputMode={inputMode}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-0 top-2 origin-left -translate-y-0 scale-[0.78] text-sm text-bg-ivory/55 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] peer-placeholder-shown:top-7 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:scale-[0.78] peer-focus:text-accent-champagne"
        >
          {label}
        </label>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-accent-champagne transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] peer-focus:scale-x-100"
        />
      </div>
      <FieldError id={errId}>{error}</FieldError>
    </div>
  );
}

/* --------------------------------- sent --------------------------------- */

const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const d = 58 + (i % 3) * 14;
  return {
    x: Math.cos(a) * d,
    y: Math.sin(a) * d,
    cls: i % 3 === 0 ? "bg-accent-champagne" : i % 3 === 1 ? "bg-bg-ivory" : "bg-accent-sage",
  };
});

function Sent({ name, onReset }: { name: string; onReset: () => void }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const first = name.trim().split(/\s+/)[0];

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <motion.div
      key="sent"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="flex min-h-[26rem] flex-col items-center justify-center text-center"
    >
      <div className="relative grid size-24 place-items-center">
        {SPARKS.map((s, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: s.x, y: s.y, scale: [0, 1, 0.4], opacity: [1, 1, 0] }}
            transition={{ duration: 1.1, delay: 0.35, ease: "easeOut" }}
            className={`absolute left-1/2 top-1/2 size-1.5 rounded-full ${s.cls}`}
          />
        ))}
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0.6 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 1.2, delay: 0.25, ease: "easeOut" }}
          className="absolute size-20 rounded-full border border-accent-champagne"
        />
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

      <h3 ref={ref} tabIndex={-1} className="mt-8 font-serif text-3xl text-bg-ivory outline-none sm:text-4xl">
        Message sent
      </h3>
      <p role="status" className="mt-3 max-w-xs text-sm leading-relaxed text-bg-ivory/65">
        Thank you{first ? `, ${first}` : ""}. {REPLY_PROMISE}
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-8 inline-flex h-11 items-center rounded-full border border-bg-ivory/20 px-6 text-xs font-semibold uppercase tracking-[0.16em] text-bg-ivory transition-colors hover:border-accent-champagne hover:text-accent-champagne"
      >
        Send another message
      </button>
    </motion.div>
  );
}

/* --------------------------------- form --------------------------------- */

export default function ContactForm({ endpoint = "/api/contact", onSubmit }: Props) {
  const uid = useId();
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [shake, setShake] = useState(0);

  const errors = useMemo(() => validateContact(values), [values]);
  const err = (k: Key) => (attempted || touched[k] ? errors[k] : undefined);
  const set = (k: Key) => (v: string) => setValues((x) => ({ ...x, [k]: v }));
  const blur = (k: Key) => () => setTouched((t) => ({ ...t, [k]: true }));

  // cursor glow on the card
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, color-mix(in oklab, var(--color-accent-champagne) 13%, transparent), transparent 70%)`;

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setAttempted(false);
    setCompany("");
    setServerError("");
    setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setAttempted(true);
    setServerError("");

    const errs = validateContact(values);
    const bad = (["name", "email", "phone", "subject", "message"] as Key[]).find((k) => errs[k]);
    if (bad) {
      setShake((s) => s + 1);
      const el = document.getElementById(`${uid}-${bad}`);
      (el ?? document.querySelector<HTMLElement>(`[name="${uid}-subject"]`))?.focus();
      return;
    }

    // Bots fill the hidden field; pretend it worked and send nothing.
    if (company.trim()) {
      setStatus("sent");
      return;
    }

    const payload: ContactPayload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: values.subject,
      message: values.message.trim(),
      company,
    };

    setStatus("sending");
    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error || "Request failed");
        }
      }
      setStatus("sent");
    } catch (error) {
      setServerError(
        error instanceof Error && error.message && error.message !== "Request failed"
          ? error.message
          : "We couldn't send that just now.",
      );
      setStatus("error");
    }
  };

  const sending = status === "sending";

  return (
    <div
      id="message"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        mx.set(-400);
        my.set(-400);
      }}
      className="relative scroll-mt-28 overflow-hidden rounded-[2rem] border border-bg-ivory/10 bg-brand-navy p-6 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] sm:p-9"
    >
      <motion.div aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent-champagne/15 blur-3xl" />

      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {status === "sent" ? (
            <Sent key="sent" name={values.name} onReset={reset} />
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="font-serif text-3xl leading-tight text-bg-ivory sm:text-4xl">Send a message</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-bg-ivory/65">
                Tell Charity what you&apos;re planning and she&apos;ll get back to you personally.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <FloatingField
                    id={`${uid}-name`}
                    name="name"
                    label="Full name"
                    autoComplete="name"
                    value={values.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                    error={err("name")}
                    maxLength={120}
                  />
                  <FloatingField
                    id={`${uid}-phone`}
                    name="phone"
                    label="Phone (optional)"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    error={err("phone")}
                    maxLength={40}
                  />
                </div>

                <FloatingField
                  id={`${uid}-email`}
                  name="email"
                  label="Email address"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={set("email")}
                  onBlur={blur("email")}
                  error={err("email")}
                  maxLength={200}
                />

                {/* topic */}
                <fieldset aria-describedby={err("subject") ? `${uid}-subject-err` : undefined}>
                  <legend className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-bg-ivory/55">
                    What&apos;s this about?
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map((s) => {
                      const on = values.subject === s.id;
                      return (
                        <label key={s.id} className="cursor-pointer">
                          <input
                            type="radio"
                            name={`${uid}-subject`}
                            value={s.id}
                            checked={on}
                            onChange={() => {
                              set("subject")(s.id);
                              blur("subject")();
                            }}
                            className="peer sr-only"
                          />
                          <span
                            className={`relative flex h-10 items-center rounded-full border px-4 text-xs font-medium transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-champagne ${
                              on
                                ? "border-accent-champagne"
                                : "border-bg-ivory/15 bg-bg-ivory/5 hover:border-bg-ivory/40"
                            }`}
                          >
                            {on && (
                              <motion.span
                                layoutId="contact-subject-pill"
                                className="absolute inset-0 rounded-full bg-accent-champagne"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              />
                            )}
                            <span className={`relative z-10 ${on ? "text-brand-dark" : "text-bg-ivory/80"}`}>
                              {s.label}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id={`${uid}-subject-err`}>{err("subject")}</FieldError>
                </fieldset>

                <div>
                  <FloatingField
                    id={`${uid}-message`}
                    name="message"
                    label="Your message"
                    multiline
                    rows={4}
                    value={values.message}
                    onChange={set("message")}
                    onBlur={blur("message")}
                    error={err("message")}
                    maxLength={MESSAGE_MAX}
                  />
                  <p
                    aria-hidden="true"
                    className={`mt-2 text-right text-[0.68rem] tabular-nums ${
                      values.message.length > MESSAGE_MAX * 0.9 ? "text-accent-champagne" : "text-bg-ivory/45"
                    }`}
                  >
                    {values.message.length}/{MESSAGE_MAX}
                  </p>
                </div>

                {/* honeypot */}
                <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
                  <label>
                    Company
                    <input
                      type="text"
                      name="company"
                      tabIndex={-1}
                      autoComplete="off"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </label>
                </div>

                <AnimatePresence initial={false}>
                  {status === "error" && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="flex items-start gap-2 rounded-2xl border border-accent-champagne/40 bg-accent-champagne/10 p-4 text-xs leading-relaxed text-bg-ivory/85">
                        <AlertIcon className="mt-0.5 size-4 shrink-0 text-accent-champagne" />
                        <span>
                          {serverError} Please try again, or call{" "}
                          <a href={PHONE_HREF} className="font-semibold text-accent-champagne underline underline-offset-4">
                            {PHONE_DISPLAY}
                          </a>
                          .
                        </span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <motion.div
                    key={shake}
                    animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                    transition={{ duration: 0.4 }}
                  >
                    <button
                      type="submit"
                      disabled={sending}
                      className="group flex h-14 w-full items-center justify-between rounded-full bg-accent-champagne pl-7 pr-2 text-sm font-semibold text-brand-dark transition-colors duration-300 hover:bg-accent-champagne-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg-ivory disabled:cursor-wait disabled:opacity-90 sm:inline-flex sm:w-auto sm:gap-8"
                    >
                      {sending ? "Sending…" : "Send message"}
                      <span className="grid size-10 place-items-center rounded-full bg-brand-dark text-accent-champagne">
                        {sending ? (
                          <span className="size-4 animate-spin rounded-full border-2 border-accent-champagne/30 border-t-accent-champagne" />
                        ) : (
                          <SendIcon className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        )}
                      </span>
                    </button>
                  </motion.div>

                  <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.72rem] text-bg-ivory/55">
                    <span className="inline-flex items-center gap-1.5">
                      <ClockIcon className="size-3.5" />
                      {REPLY_PROMISE}
                    </span>
                    <a href={PHONE_HREF} className="inline-flex items-center gap-1.5 transition-colors hover:text-accent-champagne">
                      <PhoneIcon className="size-3.5" />
                      {PHONE_DISPLAY}
                    </a>
                  </p>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}