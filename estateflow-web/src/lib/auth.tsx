"use client";

import { GoogleAuthProvider, confirmPasswordReset, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updatePassword, updateProfile, verifyPasswordResetCode, type User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { firebaseAuth, firebaseConfigMissing, firestore } from "./firebase";

export const auth = firebaseAuth;
export type AppUser = { id: string; email: string | null; user_metadata: Record<string, unknown> };
function toAppUser(user: FirebaseUser): AppUser { return { id: user.uid, email: user.email, user_metadata: { full_name: user.displayName ?? "", provider: user.providerData[0]?.providerId ?? "password" } }; }

export async function ensureUserProfile(user: FirebaseUser, name?: string) {
  const ref = doc(firestore, "users", user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) return existing.data();
  const profile = { uid: user.uid, name: name ?? user.displayName ?? "", email: user.email ?? "", appearance: "system", accent: "teal", createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  await setDoc(ref, profile);
  return profile;
}
export async function saveUserProfile(uid: string, patch: Record<string, unknown>) { await setDoc(doc(firestore, "users", uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true }); }
export { confirmPasswordReset, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updatePassword, updateProfile, verifyPasswordResetCode, GoogleAuthProvider };

interface AuthContextValue { user: AppUser | null; profile: { uid: string; name: string; email: string; appearance: string; accent: string } | null; loading: boolean; configError: string | null; profileError: string | null; refreshProfile: () => Promise<void>; signOutUser: () => Promise<void>; }
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null); const [profile, setProfile] = useState<AuthContextValue["profile"]>(null); const [loading, setLoading] = useState(true); const [profileError, setProfileError] = useState<string | null>(null); const userRef = useRef<AppUser | null>(null);
  const loadProfile = useCallback(async (nextUser: AppUser | null) => { if (!nextUser) return; try { const snapshot = await getDoc(doc(firestore, "users", nextUser.id)); if (userRef.current?.id !== nextUser.id) return; setProfile(snapshot.exists() ? snapshot.data() as AuthContextValue["profile"] : null); setProfileError(null); } catch (error) { if (userRef.current?.id !== nextUser.id) return; setProfile(null); setProfileError(error instanceof Error ? error.message : "Could not load profile."); } }, []);
  useEffect(() => onAuthStateChanged(firebaseAuth, (firebaseUser) => { const nextUser = firebaseUser ? toAppUser(firebaseUser) : null; userRef.current = nextUser; setUser(nextUser); setLoading(false); if (nextUser) void loadProfile(nextUser); else { setProfile(null); setProfileError(null); } }), [loadProfile]);
  const refreshProfile = useCallback(async () => { await loadProfile(userRef.current); }, [loadProfile]); const signOutUser = useCallback(async () => { await signOut(firebaseAuth); }, []);
  const value = useMemo(() => ({ user, profile, loading, configError: firebaseConfigMissing.length ? "Firebase configuration is incomplete." : null, profileError, refreshProfile, signOutUser }), [user, profile, loading, profileError, refreshProfile, signOutUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue { const context = useContext(AuthContext); if (!context) throw new Error("useAuth must be used inside <AuthProvider>."); return context; }
