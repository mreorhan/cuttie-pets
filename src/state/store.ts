import { useSyncExternalStore } from 'react';

import type { Lang } from '../i18n';
import { evaluateStickers } from '../features/album/stickers';
import { readJSON, writeJSON } from './storage';

export type CareEvent = 'listen' | 'feed' | 'wash' | 'sleep' | 'play';
export type AccessoryId = 'hat' | 'crown' | 'bow' | 'glasses' | 'scarf';

export type AppState = {
  muted: boolean;
  /** Language said after Turkish; null turns the multilingual mode off. */
  secondLang: Exclude<Lang, 'tr'> | null;
  realMode: boolean;
  premium: boolean;
  counts: Record<string, Partial<Record<CareEvent, number>>>;
  gamesWon: Record<string, number>;
  stickers: string[];
  /** Sticker earned since the child last saw the "new sticker" balloon. */
  freshSticker: string | null;
  wardrobe: Record<string, AccessoryId | null>;
};

const key = 'minik-dostlar/state/v1';
const initial: AppState = {
  muted: false,
  secondLang: null,
  realMode: false,
  premium: false,
  counts: {},
  gamesWon: {},
  stickers: [],
  freshSticker: null,
  wardrobe: {},
};

let state: AppState = readJSON(key, initial);
const listeners = new Set<() => void>();

function set(update: (current: AppState) => Partial<AppState>) {
  state = { ...state, ...update(state) };
  writeJSON(key, state);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState<T>(select: (current: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

export function getAppState() {
  return state;
}

function withStickers(next: AppState): Partial<AppState> {
  const earned = evaluateStickers(next).filter((id) => !next.stickers.includes(id));
  if (!earned.length) return next;
  return { ...next, stickers: [...next.stickers, ...earned], freshSticker: earned[earned.length - 1] };
}

export const actions = {
  setMuted: (muted: boolean) => set(() => ({ muted })),
  setSecondLang: (secondLang: AppState['secondLang']) => set(() => ({ secondLang })),
  setRealMode: (realMode: boolean) => set(() => ({ realMode })),
  setPremium: (premium: boolean) => set(() => ({ premium })),
  wear: (animalId: string, accessory: AccessoryId | null) =>
    set((current) => ({ wardrobe: { ...current.wardrobe, [animalId]: accessory } })),
  track: (event: CareEvent, animalId: string) => set((current) => {
    const forAnimal = current.counts[animalId] ?? {};
    const counts = { ...current.counts, [animalId]: { ...forAnimal, [event]: (forAnimal[event] ?? 0) + 1 } };
    return withStickers({ ...current, counts });
  }),
  winGame: (gameId: string) => set((current) => {
    const gamesWon = { ...current.gamesWon, [gameId]: (current.gamesWon[gameId] ?? 0) + 1 };
    return withStickers({ ...current, gamesWon });
  }),
  clearFreshSticker: () => set(() => ({ freshSticker: null })),
  resetProgress: () => set(() => ({ counts: {}, gamesWon: {}, stickers: [], freshSticker: null, wardrobe: {} })),
};
