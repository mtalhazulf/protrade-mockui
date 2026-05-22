import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppState } from "./types";
import { buildSeed } from "./seed";

const STORAGE_KEY = "protrade.state.v1";
const VERSION = 1;

interface PersistShape {
  version: number;
  state: AppState;
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeed();
    const parsed: PersistShape = JSON.parse(raw);
    if (parsed.version !== VERSION) return buildSeed();
    return parsed.state;
  } catch {
    return buildSeed();
  }
}

function save(state: AppState) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: VERSION, state } satisfies PersistShape)
  );
}

interface StoreContextValue {
  state: AppState;
  setState: (updater: (s: AppState) => AppState) => void;
  reset: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<AppState>(() => load());

  useEffect(() => {
    save(state);
  }, [state]);

  const setState = useCallback((updater: (s: AppState) => AppState) => {
    setStateRaw((prev) => updater(prev));
  }, []);

  const reset = useCallback(() => {
    const fresh = buildSeed();
    setStateRaw(fresh);
  }, []);

  const value = useMemo(() => ({ state, setState, reset }), [state, setState, reset]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function useAppState() {
  return useStore().state;
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
