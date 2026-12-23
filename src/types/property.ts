export type PropertyType = "Condo" | "House" | "Bungalow" | "Acreage";
export type Region = "Winnipeg" | "Rural";

export interface PropertyHighlight {
  title: string;
  text: string;
  image: string;
  chips: string[];
}

export interface Property {
  id: string;
  title: string;
  community: string;
  region: Region;
  type: PropertyType;
  /** Approximate coordinates (community level). Replace with exact ones if you want exact pins. */
  lat: number;
  lng: number;
  /** null = "Contact for price" */
  price: number | null;
  beds: number;
  baths: number | null;
  sqft: number;
  lot: string | null;
  description: string;
  image: string;
  /** 1, 2, 3 = shown in the hero rotation, in that order */
  featured?: 1 | 2 | 3;
  highlights: PropertyHighlight[];
}

export interface Filters {
  community: string;
  type: string;
  budget: string;
}