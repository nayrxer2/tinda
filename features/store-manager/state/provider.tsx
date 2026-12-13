"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { InMemoryStoreRepository } from "../data/in-memory-repository";
import type {
  ApplicationState,
  OperationResult,
  StoreCommand,
} from "../domain/types";

type StoreContextValue = {
  state: ApplicationState;
  businessDateKey: string;
  execute(command: StoreCommand): OperationResult;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  initialState,
  businessDateKey,
  children,
}: {
  initialState: ApplicationState;
  businessDateKey: string;
  children: ReactNode;
}) {
  const [repository] = useState(
    () => new InMemoryStoreRepository(initialState),
  );
  const state = useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
    repository.getSnapshot,
  );
  const value = useMemo(
    () => ({ state, businessDateKey, execute: repository.execute }),
    [repository, state, businessDateKey],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("useStore must be used within StoreProvider.");
  }
  return value;
}

export function createEntityId(prefix: string): string {
  return `${prefix}-${globalThis.crypto.randomUUID()}`;
}
