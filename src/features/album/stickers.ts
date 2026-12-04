import { animals, type AnimalDef } from '../../animals';
import type { AppState, CareEvent } from '../../state/store';
import { games } from '../games/games';

export type StickerKind = 'listen' | 'feed' | 'care';

export const careGoal: Record<StickerKind, Partial<Record<CareEvent, number>>> = {
  listen: { listen: 5 },
  feed: { feed: 3 },
  care: { wash: 1, sleep: 1, play: 1 },
};

export const stickerKinds: { kind: StickerKind; label: string; icon: (animal: AnimalDef) => string }[] = [
  { kind: 'listen', label: 'Dinle', icon: () => '🎵' },
  { kind: 'feed', label: 'Besle', icon: (animal) => animal.foodIcon },
  { kind: 'care', label: 'Bakım', icon: () => '💛' },
];

export const animalSticker = (animalId: string, kind: StickerKind) => `${animalId}:${kind}`;
export const gameSticker = (gameId: string) => `game:${gameId}`;

/** Progress toward one sticker, 0–1. */
export function stickerProgress(state: Pick<AppState, 'counts'>, animalId: string, kind: StickerKind) {
  const counts = state.counts[animalId] ?? {};
  const goal = Object.entries(careGoal[kind]) as [CareEvent, number][];
  const done = goal.reduce((sum, [event, target]) => sum + Math.min(counts[event] ?? 0, target), 0);
  const total = goal.reduce((sum, [, target]) => sum + target, 0);
  return { done, total };
}

/** Every sticker the given progress has earned. */
export function evaluateStickers(state: Pick<AppState, 'counts' | 'gamesWon'>) {
  const earned: string[] = [];
  for (const animal of animals) {
    for (const { kind } of stickerKinds) {
      const { done, total } = stickerProgress(state, animal.id, kind);
      if (done >= total) earned.push(animalSticker(animal.id, kind));
    }
  }
  for (const game of games) {
    if ((state.gamesWon[game.id] ?? 0) > 0) earned.push(gameSticker(game.id));
  }
  return earned;
}
