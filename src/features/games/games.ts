import type { AnimalDef } from '../../animals';
import type { Feature } from '../../premium';

export type GameId = 'sound-quiz' | 'shadow-match' | 'memory' | 'mother-baby';

export type GameInfo = {
  id: GameId;
  title: string;
  hint: string;
  icon: string;
  color: string;
  feature: Feature;
  /** Whether the bundled animals have what the game needs (e.g. baby art). */
  isAvailable: (animals: AnimalDef[]) => boolean;
};

export const games: GameInfo[] = [
  {
    id: 'sound-quiz',
    title: 'Kim dedi?',
    hint: 'Sesi dinle, hayvanı bul',
    icon: '👂',
    color: '#E5E3FA',
    feature: 'game:sound-quiz',
    isAvailable: (list) => list.length >= 3,
  },
  {
    id: 'shadow-match',
    title: 'Gölge kimin?',
    hint: 'Gölgeyi sahibine eşle',
    icon: '🌑',
    color: '#D9ECE2',
    feature: 'game:shadow-match',
    isAvailable: (list) => list.length >= 3,
  },
  {
    id: 'memory',
    title: 'Hafıza kartları',
    hint: 'Aynı iki kartı bul',
    icon: '🃏',
    color: '#FBE8D7',
    feature: 'game:memory',
    isAvailable: (list) => list.length >= 3,
  },
  {
    id: 'mother-baby',
    title: 'Annesini bul',
    hint: 'Yavruyu annesine götür',
    icon: '🍼',
    color: '#F8EDC6',
    feature: 'game:mother-baby',
    isAvailable: (list) => list.filter((animal) => animal.baby).length >= 2,
  },
];

export function gameInfo(id: GameId) {
  return games.find((game) => game.id === id)!;
}
