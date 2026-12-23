// ---------------------------------------------------------------------------
// SAMPLE DATA — every listing below is a placeholder (titles, streets,
// prices, specs). Replace PROPERTIES with your CMS / API response; the shape
// stays the same. Photos are Unsplash stand-ins.
// ---------------------------------------------------------------------------

export type Region = "Winnipeg" | "Rural Manitoba";
export type Category = "Residential" | "Condo" | "Acreage" | "Waterfront";
export type Status = "New listing" | "For sale" | "Price reduced" | "Open house";
export type StatusFilter = "All" | Status | "Saved";

export interface Property {
  id: string;
  title: string;
  location: string;
  region: Region;
  category: Category;
  status: Status;
  price: number; // CAD
  beds: number;
  baths: number;
  sqft: number;
  lot: string;
  yearBuilt: number;
  blurb: string;
  tags: string[]; // short chips on the card
  highlights: string[]; // checklist in the detail view
  images: string[]; // first image is the cover
}

export type ViewMode = "In person" | "Video tour" | "No preference";

export interface TourRequest {
  propertyId: string;
  propertyTitle: string;
  mode: ViewMode;
  date: string; // YYYY-MM-DD (local)
  time: string; // e.g. "2:00 PM"
  name: string;
  phone: string;
  email: string;
  note: string;
}

/* ------------------------------- photos ------------------------------- */

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const PHOTO = {
  modernPool: "1600596542815-ffad4c1539a9",
  whiteModern: "1600585154340-be6161a56a0c",
  livingModern: "1600607687939-ce8a6c25118c",
  gardenModern: "1600566753190-17f0baa2a6c3",
  duskEstate: "1512917774080-9991f1c4c750",
  glassHouse: "1564013799919-ab600027ffc6",
  suburban: "1568605114967-8130f3a36994",
  lawnHouse: "1570129477492-45c003edd2be",
  largeHouse: "1580587771525-78b9dba3b914",
  exterior2: "1605276374104-dee2a0ed3cd6",
  exterior3: "1600047509807-ba8f99d2cdde",
  interior1: "1600573472592-401b489a3cdc",
  kitchen1: "1560448204-e02f11c3d0e2",
  living2: "1502672260266-1c1ef2d93688",
  loft: "1560185007-cde436f6a4d0",
  kitchen2: "1556911220-bff31c812dba",
  kitchen3: "1484154218962-a197022b5858",
  bedroom: "1540518614846-7eded433c457",
  interior2: "1600210492486-724fe5c67fb0",
  house5: "1600121848594-d8644e57abab",
  bath: "1600585152915-d208bec867a1",
} as const;

/* ------------------------------ listings ------------------------------ */

export const PROPERTIES: Property[] = [
  {
    id: "tuxedo-residence",
    title: "The Tuxedo Residence",
    location: "Tuxedo, Winnipeg",
    region: "Winnipeg",
    category: "Residential",
    status: "New listing",
    price: 1295000,
    beds: 5,
    baths: 4,
    sqft: 3850,
    lot: "0.22 acres",
    yearBuilt: 2019,
    blurb:
      "An architect-designed family home with soaring ceilings, a chef's kitchen and a private landscaped yard.",
    tags: ["Chef's kitchen", "Triple garage", "Walk-out lower"],
    highlights: [
      "Floor-to-ceiling windows across the main level",
      "Primary suite with spa bath and dressing room",
      "Heated triple garage and mudroom",
      "Fenced, professionally landscaped yard",
    ],
    images: [
      img(PHOTO.glassHouse),
      img(PHOTO.livingModern),
      img(PHOTO.kitchen1),
    ],
  },
  {
    id: "charleswood-family",
    title: "Charleswood Family Home",
    location: "Charleswood, Winnipeg",
    region: "Winnipeg",
    category: "Residential",
    status: "For sale",
    price: 624900,
    beds: 4,
    baths: 3,
    sqft: 2410,
    lot: "0.18 acres",
    yearBuilt: 2008,
    blurb:
      "Bright two-storey on a quiet crescent, minutes from schools, paths and the Assiniboine Forest.",
    tags: ["Quiet crescent", "Finished basement", "Near schools"],
    highlights: [
      "Open-concept main floor with gas fireplace",
      "Finished basement with rec room and guest bedroom",
      "South-facing deck and mature trees",
      "Walking distance to schools and parks",
    ],
    images: [
      img(PHOTO.suburban),
      img(PHOTO.living2),
      img(PHOTO.kitchen2),
    ],
  },
  {
    id: "river-heights-bungalow",
    title: "River Heights Bungalow",
    location: "River Heights, Winnipeg",
    region: "Winnipeg",
    category: "Residential",
    status: "Price reduced",
    price: 489000,
    beds: 3,
    baths: 2,
    sqft: 1650,
    lot: "0.15 acres",
    yearBuilt: 1957,
    blurb:
      "A beautifully updated mid-century bungalow with original character, refinished hardwood and a sunny garden.",
    tags: ["Updated", "Hardwood floors", "Mature lot"],
    highlights: [
      "Refinished original hardwood throughout",
      "Renovated kitchen and bathrooms",
      "Updated windows, furnace and electrical",
      "Sunny garden with detached garage",
    ],
    images: [
      img(PHOTO.lawnHouse),
      img(PHOTO.interior1),
      img(PHOTO.bedroom),
    ],
  },
  {
    id: "exchange-loft",
    title: "Exchange District Loft",
    location: "Exchange District, Winnipeg",
    region: "Winnipeg",
    category: "Condo",
    status: "Open house",
    price: 329000,
    beds: 1,
    baths: 1,
    sqft: 1120,
    lot: "Condominium",
    yearBuilt: 1912,
    blurb:
      "Exposed brick, timber beams and 12-foot windows in a converted warehouse steps from the city's best restaurants.",
    tags: ["Exposed brick", "Heritage building", "Walkable"],
    highlights: [
      "Original brick and timber beams",
      "12-foot ceilings and oversized windows",
      "In-suite laundry and secure underground parking",
      "Steps from cafés, theatres and the river walk",
    ],
    images: [
      img(PHOTO.loft),
      img(PHOTO.kitchen3),
      img(PHOTO.interior2),
    ],
  },
  {
    id: "osborne-condo",
    title: "Osborne Village Condo",
    location: "Osborne Village, Winnipeg",
    region: "Winnipeg",
    category: "Condo",
    status: "For sale",
    price: 279900,
    beds: 2,
    baths: 1,
    sqft: 940,
    lot: "Condominium",
    yearBuilt: 2012,
    blurb:
      "A light-filled two-bedroom in one of Winnipeg's most walkable neighbourhoods, ideal for first-time buyers.",
    tags: ["First-time buyer", "Walkable", "Low fees"],
    highlights: [
      "Corner unit with two exposures",
      "Stainless appliances and quartz counters",
      "Balcony with city views",
      "Walk to groceries, transit and the river",
    ],
    images: [
      img(PHOTO.interior2),
      img(PHOTO.kitchen2),
      img(PHOTO.bath),
    ],
  },
  {
    id: "springfield-acreage",
    title: "Springfield Acreage",
    location: "R.M. of Springfield, MB",
    region: "Rural Manitoba",
    category: "Acreage",
    status: "New listing",
    price: 879000,
    beds: 4,
    baths: 3,
    sqft: 2980,
    lot: "5.1 acres",
    yearBuilt: 2014,
    blurb:
      "Room to breathe just outside the city: a modern bungalow with a heated shop, fire pit and open sky.",
    tags: ["5+ acres", "Heated shop", "Close to city"],
    highlights: [
      "Vaulted great room overlooking the property",
      "40×60 heated shop with 14-foot doors",
      "Private well and septic, recently serviced",
      "Twenty minutes to Winnipeg",
    ],
    images: [
      img(PHOTO.modernPool),
      img(PHOTO.gardenModern),
      img(PHOTO.livingModern),
    ],
  },
  {
    id: "lac-du-bonnet-retreat",
    title: "Lakeside Retreat",
    location: "Lac du Bonnet, MB",
    region: "Rural Manitoba",
    category: "Waterfront",
    status: "For sale",
    price: 749000,
    beds: 3,
    baths: 2,
    sqft: 1780,
    lot: "0.9 acres",
    yearBuilt: 2016,
    blurb:
      "Four-season waterfront living with a private dock, wraparound deck and sunsets that stop the evening.",
    tags: ["Waterfront", "Private dock", "Four-season"],
    highlights: [
      "Private dock and sandy shoreline",
      "Wraparound deck with lake views",
      "Wood-burning stone fireplace",
      "Insulated for year-round use",
    ],
    images: [
      img(PHOTO.duskEstate),
      img(PHOTO.exterior3),
      img(PHOTO.living2),
    ],
  },
  {
    id: "niverville-modern",
    title: "Niverville Modern Build",
    location: "Niverville, MB",
    region: "Rural Manitoba",
    category: "Residential",
    status: "Open house",
    price: 559000,
    beds: 3,
    baths: 3,
    sqft: 2050,
    lot: "0.17 acres",
    yearBuilt: 2022,
    blurb:
      "Nearly new, energy-efficient and ready to move in, in one of the province's fastest-growing communities.",
    tags: ["Built 2022", "Energy efficient", "Move-in ready"],
    highlights: [
      "High-efficiency heating and triple-pane windows",
      "Quartz kitchen with walk-in pantry",
      "Attached double garage",
      "New-home warranty remaining",
    ],
    images: [
      img(PHOTO.whiteModern),
      img(PHOTO.kitchen1),
      img(PHOTO.bedroom),
    ],
  },
  {
    id: "steinbach-hobby-farm",
    title: "Steinbach Hobby Farm",
    location: "Steinbach area, MB",
    region: "Rural Manitoba",
    category: "Acreage",
    status: "Price reduced",
    price: 965000,
    beds: 4,
    baths: 2,
    sqft: 2300,
    lot: "12 acres",
    yearBuilt: 2003,
    blurb:
      "A farmhouse, barn and fenced pasture for the family that wants animals, gardens and a slower pace.",
    tags: ["12 acres", "Barn & pasture", "Hobby farm"],
    highlights: [
      "Updated farmhouse with wraparound porch",
      "Barn with stalls, tack room and hay loft",
      "Fenced pasture and large garden space",
      "Established shelterbelt and yard",
    ],
    images: [
      img(PHOTO.largeHouse),
      img(PHOTO.exterior2),
      img(PHOTO.interior1),
    ],
  },
];

/* ------------------------------- filters ------------------------------- */

export const REGION_OPTIONS = ["All regions", "Winnipeg", "Rural Manitoba"] as const;

export const CATEGORY_OPTIONS = [
  "All types",
  "Residential",
  "Condo",
  "Acreage",
  "Waterfront",
] as const;

export const PRICE_BANDS = [
  { label: "Any price", min: 0, max: Number.POSITIVE_INFINITY },
  { label: "Under $400K", min: 0, max: 400000 },
  { label: "$400K – $700K", min: 400000, max: 700000 },
  { label: "$700K – $1M", min: 700000, max: 1000000 },
  { label: "$1M +", min: 1000000, max: Number.POSITIVE_INFINITY },
] as const;

export const STATUS_CHIPS: StatusFilter[] = [
  "All",
  "New listing",
  "Open house",
  "Price reduced",
  "Saved",
];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const TIME_SLOTS = [
  "9:00 AM",
  "10:30 AM",
  "12:00 PM",
  "2:00 PM",
  "4:00 PM",
  "5:30 PM",
] as const;