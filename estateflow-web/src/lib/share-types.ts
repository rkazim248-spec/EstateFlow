import {
  AREA_UNITS,
  PRICE_UNITS,
  PROPERTY_PURPOSES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  type AreaUnit,
  type PriceUnit,
  type PropertyPurpose,
  type PropertyStatus,
  type PropertyType,
} from "./constants";
import type { TimestampLike } from "./types";
import { toDate } from "./types";

/** The only property fields that may be rendered on a public share page. */
export interface PublicPropertySnapshot {
  name: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  bedrooms: string;
  customBedrooms: string;
  area: number;
  areaUnit: AreaUnit;
  price: number;
  priceUnit: PriceUnit;
  location: string;
  status: PropertyStatus;
  description: string;
  bathrooms: string;
  imageUrl: string;
  /**
   * Present only when the property owner explicitly opted in to showing
   * contact details on the public page.
   */
  contact?: {
    name: string;
    phone: string;
  };
}

export interface SharedPropertyDocument {
  propertyId: string;
  enabled: boolean;
  snapshot: PublicPropertySnapshot;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type FirestoreRestValue = Record<string, unknown>;

export function isShareToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{20,64}$/.test(value);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/,/g, "").trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

/** Decodes the small subset of Firestore REST values used by share pages. */
export function decodeFirestoreValue(value: unknown): unknown {
  const record = asRecord(value);
  if (!record) return undefined;

  if ("stringValue" in record) return record.stringValue;
  if ("booleanValue" in record) return record.booleanValue;
  if ("integerValue" in record) return Number(record.integerValue);
  if ("doubleValue" in record) return Number(record.doubleValue);
  if ("timestampValue" in record) return record.timestampValue;
  if ("nullValue" in record) return null;

  if ("mapValue" in record) {
    const map = asRecord(record.mapValue);
    return decodeFirestoreFields(asRecord(map?.fields) ?? {});
  }

  if ("arrayValue" in record) {
    const array = asRecord(record.arrayValue);
    const values = Array.isArray(array?.values) ? array.values : [];
    return values.map(decodeFirestoreValue);
  }

  return undefined;
}

export function decodeFirestoreFields(
  fields: Record<string, unknown>,
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    data[key] = decodeFirestoreValue(value);
  }
  return data;
}

function safeHttpUrl(value: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function clip(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

/**
 * Allow-lists the snapshot before it reaches React. This is a second line of
 * defence behind the Firestore rules: even a malformed or tampered document
 * cannot inject private owner fields into the public page.
 */
export function normalizePublicSnapshot(input: unknown): PublicPropertySnapshot | null {
  const raw = asRecord(input);
  if (!raw) return null;

  const contactRaw = asRecord(raw.contact);
  const contact = contactRaw
    ? {
        name: clip(asString(contactRaw.name), 120),
        phone: clip(asString(contactRaw.phone), 40),
      }
    : null;

  return {
    name: clip(asString(raw.name), 200) || "Property listing",
    purpose: oneOf(raw.purpose, PROPERTY_PURPOSES, "Sell"),
    type: oneOf(raw.type, PROPERTY_TYPES, "House"),
    bedrooms: clip(asString(raw.bedrooms), 120),
    customBedrooms: clip(asString(raw.customBedrooms), 200),
    area: Math.max(0, asNumber(raw.area)),
    areaUnit: oneOf(raw.areaUnit, AREA_UNITS, "Marla"),
    price: Math.max(0, asNumber(raw.price)),
    priceUnit: oneOf(raw.priceUnit, PRICE_UNITS, "Lakh"),
    location: clip(asString(raw.location), 200),
    status: oneOf(raw.status, PROPERTY_STATUSES, "Available"),
    description: clip(asString(raw.description), 4000),
    bathrooms: clip(asString(raw.bathrooms), 40),
    imageUrl: safeHttpUrl(asString(raw.imageUrl ?? raw.image_url)),
    ...(contact && (contact.name || contact.phone) ? { contact } : {}),
  };
}

export function sharedPropertyFromFirestore(
  fields: Record<string, unknown>,
): SharedPropertyDocument | null {
  const propertyId = asString(fields.propertyId);
  if (!propertyId || !asBoolean(fields.enabled)) return null;

  const snapshot = normalizePublicSnapshot(fields.snapshot);
  if (!snapshot) return null;

  return {
    propertyId,
    enabled: true,
    snapshot,
    createdAt: toDate(fields.createdAt as TimestampLike),
    updatedAt: toDate(fields.updatedAt as TimestampLike),
  };
}
