// Shared by the form (client) and the API route (server) so the rules never drift.
import { MESSAGE_MAX, SUBJECTS } from "./contactdata";

export type ContactValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(v: ContactValues): ContactErrors {
  const e: ContactErrors = {};
  const name = v.name.trim();
  const email = v.email.trim();
  const phone = v.phone.trim();
  const message = v.message.trim();

  if (name.length < 2) e.name = "Please tell us your name";
  if (!email) e.email = "We need an email to reply to";
  else if (!EMAIL_RE.test(email)) e.email = "That email doesn't look right";
  if (phone && phone.replace(/\D/g, "").length < 10) e.phone = "That phone number looks short";
  if (!SUBJECTS.some((s) => s.id === v.subject)) e.subject = "Pick what this is about";
  if (message.length < 10) e.message = "A few more words, please (10 characters minimum)";
  else if (message.length > MESSAGE_MAX) e.message = `Please keep it under ${MESSAGE_MAX} characters`;
  return e;
}