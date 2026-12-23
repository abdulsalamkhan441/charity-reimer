// ---------------------------------------------------------------------------
// Contact content. Everything you may want to edit lives here.
// PLACEHOLDERS to confirm: CONTACT_EMAIL (read off the site screenshot),
// REPLY_PROMISE, the social links in hero-data.ts, and the map position.
// ---------------------------------------------------------------------------

export const CONTACT_EMAIL = "charityreimer0531@gmail.com";
export const CONTACT_LOCATION = "Winnipeg, MB";
export const SERVICE_AREA = "Winnipeg & surrounding rural areas";
export const REPLY_PROMISE = "Charity replies within one working day.";

// OpenStreetMap embed (no API key). Swap for a Google Maps embed URL if you prefer.
export const MAP_EMBED_SRC =
  "https://www.openstreetmap.org/export/embed.html?bbox=-97.45%2C49.78%2C-96.83%2C50.02&layer=mapnik&marker=49.8951%2C-97.1384";
export const MAP_LARGE_LINK =
  "https://www.openstreetmap.org/?mlat=49.8951&mlon=-97.1384#map=11/49.8951/-97.1384";
export const DIRECTIONS_LINK =
  "https://www.google.com/maps/search/?api=1&query=Winnipeg%2C+Manitoba";

export const SUBJECTS = [
  { id: "buying", label: "Buying a home" },
  { id: "selling", label: "Selling my home" },
  { id: "valuation", label: "Home valuation" },
  { id: "rural", label: "Rural property" },
  { id: "other", label: "Something else" },
] as const;

export type SubjectId = (typeof SUBJECTS)[number]["id"];

export const MESSAGE_MAX = 1000;
export const MARQUEE_WORDS = ["Buy", "Sell", "Winnipeg", "Rural", "Charity"] as const;