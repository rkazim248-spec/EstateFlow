import { addDoc, collection, deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { firestore } from "./firebase";
import { refreshSharedProperty } from "./share";

export const PROPERTIES_COLLECTION = "properties";
export const CLIENTS_COLLECTION = "clients";
function toPkr(value: number, unit: string): number { switch (unit) { case "Thousand Per Month": return value * 1000; case "Lakh": case "Lakh Per Month": return value * 100000; case "Crore": return value * 10000000; default: return value; } }
export function propertyPayload(values: Record<string, unknown>, uid: string) { const price = Number(values.price); const priceUnit = values.priceUnit as string; return { name: String(values.name ?? "").trim(), purpose: values.purpose, type: values.type, bedrooms: values.bedrooms, customBedrooms: String(values.customBedrooms ?? "").trim(), area: Number(values.area), areaUnit: values.areaUnit, price, priceUnit, location: String(values.location ?? "").trim(), status: values.status, ownerName: String(values.ownerName ?? "").trim(), ownerPhone: String(values.ownerPhone ?? "").trim(), ownerCondition: String(values.ownerCondition ?? "").trim(), description: String(values.description ?? "").trim(), bathrooms: String(values.bathrooms ?? "").trim(), imageUrl: String(values.imageUrl ?? "").trim(), ownerId: uid, normalizedPrice: toPkr(price, priceUnit), updatedAt: serverTimestamp() }; }
export async function createProperty(values: Record<string, unknown>, uid: string) { const ref = await addDoc(collection(firestore, PROPERTIES_COLLECTION), { ...propertyPayload(values, uid), createdAt: serverTimestamp() }); return ref.id; }
export async function updateProperty(id: string, values: Record<string, unknown>, uid: string) {
  const ref = doc(firestore, PROPERTIES_COLLECTION, id);
  const existing = await getDoc(ref);
  await setDoc(ref, propertyPayload(values, uid), { merge: true });
  const data = existing.data();
  const token = typeof data?.shareToken === "string" ? data.shareToken : "";
  if (existing.exists() && data?.shareEnabled === true && token) {
    await refreshSharedProperty(token, id, values, data?.shareShowContact === true);
  }
}
export async function deleteProperty(id: string) {
  const ref = doc(firestore, PROPERTIES_COLLECTION, id);
  const existing = await getDoc(ref);
  const token = existing.data()?.shareToken;
  if (existing.exists() && typeof token === "string" && token) {
    await deleteDoc(doc(firestore, "sharedProperties", token));
  }
  await deleteDoc(ref);
}
function clientPayload(values: Record<string, unknown>, uid: string) { const budget = Number(values.budget); const budgetUnit = values.budgetUnit as string; return { name: String(values.name ?? "").trim(), phone: String(values.phone ?? "").trim(), purpose: values.purpose, type: values.type, bedrooms: values.bedrooms, customBedrooms: String(values.customBedrooms ?? "").trim(), budget, budgetUnit, location: String(values.location ?? "").trim(), requirements: String(values.requirements ?? "").trim(), condition: String(values.condition ?? "").trim(), status: values.status, ownerId: uid, normalizedBudget: toPkr(budget, budgetUnit), updatedAt: serverTimestamp() }; }
export async function createClient(values: Record<string, unknown>, uid: string) { const ref = await addDoc(collection(firestore, CLIENTS_COLLECTION), { ...clientPayload(values, uid), createdAt: serverTimestamp() }); return ref.id; }
export async function updateClient(id: string, values: Record<string, unknown>, uid: string) { await setDoc(doc(firestore, CLIENTS_COLLECTION, id), clientPayload(values, uid), { merge: true }); }
export async function deleteClient(id: string) { await deleteDoc(doc(firestore, CLIENTS_COLLECTION, id)); }
