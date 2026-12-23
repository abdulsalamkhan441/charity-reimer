// app/api/contact/route.ts
//
// Receives the contact form, validates it again on the server and emails it to
// Charity through Resend (plain fetch, no SDK). Set these env vars:
//   RESEND_API_KEY       your Resend key
//   CONTACT_TO_EMAIL     where enquiries should land
//   CONTACT_FROM_EMAIL   optional, a verified sender, e.g. "Website <hello@yourdomain.com>"
//
// In production with no key, the route answers 503 so the form shows its
// "call us instead" message. Leads are never silently dropped.
import { NextResponse } from "next/server";
import { MESSAGE_MAX, SUBJECTS } from "./contactdata";
import { validateContact, type ContactValues } from "./contactvalidation";

export const runtime = "nodejs";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "That request didn't look right." }, { status: 400 });
  }

  // Honeypot: real people never fill this in.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true });

  const values: ContactValues = {
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    subject: clean(body.subject, 40),
    message: clean(body.message, MESSAGE_MAX),
  };

  const errors = validateContact(values);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check the form and try again.", errors }, { status: 422 });
  }

  const subjectLabel = SUBJECTS.find((s) => s.id === values.subject)?.label ?? values.subject;
  const text = [
    `New website enquiry: ${subjectLabel}`,
    "",
    `Name:  ${values.name}`,
    `Email: ${values.email}`,
    `Phone: ${values.phone || "(not given)"}`,
    "",
    values.message,
  ].join("\n");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL ?? "Website <onboarding@resend.dev>";

  if (!key || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] (dev) no email configured, message not emailed:\n" + text);
      return NextResponse.json({ ok: true, dev: true });
    }
    console.error("[contact] RESEND_API_KEY / CONTACT_TO_EMAIL not set. Message was NOT delivered.");
    return NextResponse.json(
      { error: "Our messaging is temporarily unavailable." },
      { status: 503 },
    );
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: values.email,
        subject: oneLine(`Website enquiry: ${subjectLabel} · ${values.name}`),
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend rejected the message", res.status, await res.text());
      return NextResponse.json({ error: "We couldn't deliver that message." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[contact] Resend request failed", e);
    return NextResponse.json({ error: "We couldn't deliver that message." }, { status: 502 });
  }
}