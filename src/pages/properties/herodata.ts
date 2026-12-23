// Everything content-related lives here so the components stay clean.

// Swap this for your own photo any time. If you add it to /public, use "/hero.jpg".
export const HERO_IMAGE =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2400&q=80";

// OPTIONAL depth trick: a transparent PNG of the house with the sky removed.
// When set, it renders ABOVE the giant wordmark so the letters sit truly
// behind the building (like the LeonHome reference). Leave null to skip.
export const HERO_CUTOUT: string | null = null;

export const PHONE_DISPLAY = "204.985.5000";
export const PHONE_HREF = "tel:+12049855000";

export const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Properties", href: "#properties" },
  { label: "Insights", href: "#insights" },
  { label: "Contact", href: "#contact" },
] as const;

export const SOCIALS = [
  { label: "LinkedIn", href: "#", icon: "linkedin" },
  { label: "Instagram", href: "#", icon: "instagram" },
  { label: "X", href: "#", icon: "x" },
] as const;

export const FLOATING_CARDS = [
  {
    value: "MB",
    label: "Local perspective",
    text: "Rooted in South Eastern Manitoba and serving clients across the province.",
  },
  {
    value: "Rural",
    label: "Areas served",
    text: "Winnipeg and surrounding rural areas, with personal guidance every step.",
  },
] as const;