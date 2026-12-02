"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { describeDataError } from "./errors";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { firestore } from "./firebase";
import { mapClient, mapProperty } from "./mappers";
import { useAuth } from "./auth";
import type { ClientRecord, PropertyRecord } from "./types";

interface DataContextValue {
  properties: PropertyRecord[] | null;
  clients: ClientRecord[] | null;
  propertiesLoading: boolean;
  clientsLoading: boolean;
  error: string | null;
  retry: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [properties, setProperties] = useState<PropertyRecord[] | null>(null);
  const [clients, setClients] = useState<ClientRecord[] | null>(null);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) {
      setProperties(null);
      setClients(null);
      setPropertiesLoading(true);
      setClientsLoading(true);
      return;
    }

    let active = true;
    setPropertiesLoading(true);
    setClientsLoading(true);
    setError(null);

    const userId = user.id;

    // Scope queries to `ownerId == userId` so Firestore security rules
    // (`ownsExisting()`) allow the read. Sort by name client-side so the
    // query only needs Firestore's automatic single-field index on `ownerId`.
    const listen = <T extends { ownerId: string | null; name: string }>(
      name: string,
      map: (id: string, data: Record<string, unknown>) => T,
      done: (items: T[]) => void,
      setLoading: (value: boolean) => void,
    ) =>
      onSnapshot(
        query(collection(firestore, name), where("ownerId", "==", userId)),
        (snapshot) => {
          if (!active) return;
          const items = snapshot.docs
            .map((item) => map(item.id, item.data()))
            .sort((a, b) => a.name.localeCompare(b.name));
          done(items);
          setLoading(false);
        },
        (listenError) => {
          if (!active) return;
          setError(describeDataError(listenError));
          setLoading(false);
        },
      );
    const stopProperties = listen("properties", mapProperty, setProperties, setPropertiesLoading);
    const stopClients = listen("clients", mapClient, setClients, setClientsLoading);

    return () => {
      active = false;
      stopProperties();
      stopClients();
    };
  }, [user, attempt]);

  const retry = useCallback(() => {
    setProperties(null);
    setClients(null);
    setPropertiesLoading(true);
    setClientsLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  const value = useMemo(
    () => ({
      properties,
      clients,
      propertiesLoading,
      clientsLoading,
      error,
      retry,
    }),
    [properties, clients, propertiesLoading, clientsLoading, error, retry],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside <DataProvider>.");
  return context;
}
