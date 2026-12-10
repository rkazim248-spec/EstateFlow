"use client";

import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { firestore } from "./firebase";
import type { PublicPropertySnapshot } from "./share-types";
import type { PropertyRecord } from "./types";

export const SHARED_PROPERTIES_COLLECTION = "sharedProperties";

/**
 * 24 random bytes encoded as URL-safe base64. The token is the only way to
 * address the public snapshot, so it must not be derivable from the property
 * ID or the owner's account.
 */
export function generateShareToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function buildShareUrl(token: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base =
    configured ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base.replace(/\/+$/, "")}/property/${encodeURIComponent(token)}`;
}

function snapshotFromSource(
  source: PropertyRecord | Record<string, unknown>,
  showContact: boolean,
): PublicPropertySnapshot {
  const get = (key: string): unknown =>
    key in source ? (source as Record<string, unknown>)[key] : undefined;

  const snapshot: PublicPropertySnapshot = {
    name: String(get("name") ?? "").trim(),
    purpose: get("purpose") as PublicPropertySnapshot["purpose"],
    type: get("type") as PublicPropertySnapshot["type"],
    bedrooms: String(get("bedrooms") ?? ""),
    customBedrooms: String(get("customBedrooms") ?? "").trim(),
    area: Number(get("area") ?? 0),
    areaUnit: get("areaUnit") as PublicPropertySnapshot["areaUnit"],
    price: Number(get("price") ?? 0),
    priceUnit: get("priceUnit") as PublicPropertySnapshot["priceUnit"],
    location: String(get("location") ?? "").trim(),
    status: get("status") as PublicPropertySnapshot["status"],
    description: String(get("description") ?? "").trim(),
    bathrooms: String(get("bathrooms") ?? "").trim(),
    imageUrl: String(get("imageUrl") ?? "").trim(),
  };

  if (showContact) {
    const name = String(get("ownerName") ?? "").trim();
    const phone = String(get("ownerPhone") ?? "").trim();
    if (name || phone) snapshot.contact = { name, phone };
  }

  return snapshot;
}

async function writeShareDocument(
  token: string,
  propertyId: string,
  snapshot: PublicPropertySnapshot,
  options: { create?: boolean } = {},
) {
  const ref = doc(firestore, SHARED_PROPERTIES_COLLECTION, token);
  await setDoc(
    ref,
    {
      propertyId,
      enabled: true,
      snapshot,
      ...(options.create ? { createdAt: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

async function markPropertyAsShared(
  propertyId: string,
  token: string,
  showContact: boolean,
) {
  await updateDoc(doc(firestore, "properties", propertyId), {
    shareEnabled: true,
    shareToken: token,
    shareShowContact: showContact,
    shareUpdatedAt: serverTimestamp(),
  });
}

/** Creates a public snapshot from an existing property and marks it shared. */
export async function createSharedProperty(
  property: PropertyRecord,
  token: string,
  showContact: boolean,
) {
  const snapshot = snapshotFromSource(property, showContact);
  try {
    await writeShareDocument(token, property.id, snapshot, { create: true });
    await markPropertyAsShared(property.id, token, showContact);
  } catch (error) {
    // Do not leave an orphaned public document when the property update fails.
    await deleteDoc(doc(firestore, SHARED_PROPERTIES_COLLECTION, token)).catch(() => {});
    throw error;
  }
}

/**
 * Refreshes the public snapshot after the property or contact preference
 * changes. Used both by the share dialog and by `updateProperty`.
 */
export async function refreshSharedProperty(
  token: string,
  propertyId: string,
  source: PropertyRecord | Record<string, unknown>,
  showContact: boolean,
) {
  await writeShareDocument(
    token,
    propertyId,
    snapshotFromSource(source, showContact),
  );
  await markPropertyAsShared(propertyId, token, showContact);
}

/** Revokes the link first, then clears the property's sharing fields. */
export async function revokeSharedProperty(token: string, propertyId: string) {
  await deleteDoc(doc(firestore, SHARED_PROPERTIES_COLLECTION, token));
  await updateDoc(doc(firestore, "properties", propertyId), {
    shareEnabled: false,
    shareToken: "",
    shareShowContact: false,
    shareUpdatedAt: serverTimestamp(),
  });
}
