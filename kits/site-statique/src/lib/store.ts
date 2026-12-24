// État partagé, gardé dans le navigateur (localStorage). Aucun compte, rien ne quitte l'appareil.
// Règle : un sélecteur renvoie une valeur stockée, jamais un tableau ou un objet créé à la volée
// (useStore((s) => s.items.map(...)) boucle à l'infini, erreur React 185). Transformer après la lecture.
import { useSyncExternalStore } from "react";

export type Settings = { sound: boolean };
export type State = { settings: Settings };

const KEY = "__ID__.state.v1";
export const DEFAULT: State = { settings: { sound: true } };

export function parseState(raw: string | null): State {
  if (!raw) return DEFAULT;
  try {
    const parsed = JSON.parse(raw) as Partial<State>;
    return { ...DEFAULT, ...parsed, settings: { ...DEFAULT.settings, ...parsed.settings } };
  } catch {
    return DEFAULT;
  }
}

let state: State = typeof window === "undefined" ? DEFAULT : parseState(localStorage.getItem(KEY));
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // navigation privée : l'état reste en mémoire pour la session
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(DEFAULT));
}

export const actions = {
  toggleSound() {
    set({ settings: { ...state.settings, sound: !state.settings.sound } });
  },
};
