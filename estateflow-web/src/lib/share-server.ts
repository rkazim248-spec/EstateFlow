import { cache } from "react";

import {
  decodeFirestoreFields,
  isShareToken,
  sharedPropertyFromFirestore,
  type SharedPropertyDocument,
} from "./share-types";

/**
 * Reads the public snapshot through the Firestore REST API. The API key is
 * the same public web key already shipped to the browser; access is controlled
 * by the `sharedProperties` rules, not by a server secret.
 *
 * This deliberately avoids Firebase Admin credentials. It works on any Node
 * host, including a $0 deployment, and keeps privileged admin operations
 * separate from public sharing.
 */
async function fetchSharedProperty(token: string): Promise<SharedPropertyDocument | null> {
  if (!isShareToken(token)) return null;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!projectId || !apiKey) return null;

  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/sharedProperties/${encodeURIComponent(token)}` +
    `?key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;

    const body = (await response.json()) as { fields?: Record<string, unknown> };
    if (!body.fields) return null;

    return sharedPropertyFromFirestore(decodeFirestoreFields(body.fields));
  } catch {
    return null;
  }
}

/** De-duplicates the metadata and page reads during one server render. */
export const getSharedProperty = cache(fetchSharedProperty);
