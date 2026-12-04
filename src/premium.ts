import { useMemo } from 'react';

import { animals } from './animals';
import { useAppState } from './state/store';
import type { WorldId } from './worlds';

/**
 * Everything that can be locked, in one place. Flip a value to move a feature
 * between the free and premium tiers. Purchases are not wired yet: the
 * `premium` flag is set from the paywall's developer switch.
 */
export const featureTier = {
  feed: 'free',
  'game:sound-quiz': 'free',
  album: 'free',
  languages: 'premium',
  realMode: 'premium',
  wash: 'premium',
  sleep: 'premium',
  play: 'premium',
  dressUp: 'premium',
  'game:shadow-match': 'premium',
  'game:memory': 'premium',
  'game:mother-baby': 'premium',
  'world:meadow': 'free',
  'world:farm': 'free',
  'world:savanna': 'premium',
  'world:ocean': 'premium',
  'world:forest': 'premium',
  'world:polar': 'premium',
  'world:bugs': 'premium',
  'world:dinos': 'premium',
} as const satisfies Record<string, 'free' | 'premium'> & Record<`world:${WorldId}`, 'free' | 'premium'>;

export type Feature = keyof typeof featureTier;

export function isLocked(feature: Feature, premium: boolean) {
  return featureTier[feature] === 'premium' && !premium;
}

export function useLocked(feature: Feature) {
  const premium = useAppState((state) => state.premium);
  return isLocked(feature, premium);
}

export function isWorldLocked(world: WorldId, premium: boolean) {
  return isLocked(`world:${world}`, premium);
}

/** Animals of every world the child can open; games and the album draw from these. */
export function unlockedAnimals(premium: boolean) {
  return animals.filter((animal) => !isWorldLocked(animal.world, premium));
}

export function useUnlockedAnimals() {
  const premium = useAppState((state) => state.premium);
  return useMemo(() => unlockedAnimals(premium), [premium]);
}

export const premiumHighlights = [
  { icon: '🦁', title: 'Hayvan paketleri', detail: 'Savana, okyanus, orman, kutup, böcekler ve dinozorlar: 30 yeni hayvan' },
  { icon: '🌍', title: 'Çok dilli mod', detail: 'Hayvan adlarını Türkçe ve İngilizce, Almanca ya da Arapça dinleme' },
  { icon: '📷', title: 'Gerçek ses ve fotoğraf', detail: 'Gerçek hayvan sesleri ve fotoğrafları' },
  { icon: '🎲', title: 'Tüm oyunlar', detail: 'Gölge eşleştirme, hafıza kartları, annesini bul' },
  { icon: '🫧', title: 'Bakım oyunu', detail: 'Yıka, uyut, oyna ve şapka, gözlük, fular giydir' },
];
