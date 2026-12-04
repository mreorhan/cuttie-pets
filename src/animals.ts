import type { ImageSourcePropType } from 'react-native';

import { packAnimals } from './animalPacks';
import type { Lang } from './i18n';
import type { WorldId } from './worlds';

/** Where an accessory sits on the 600×600 artwork, normalized to 0–1. */
export type Anchor = { x: number; y: number; width: number; angle?: string };

/**
 * One playable animal. Only the fields above `optional` are required: a new
 * animal needs its art, a few anchors and its names, nothing else. Rigged
 * animals (see `rigs.ts`) get the full skeletal animation; the rest use the
 * simple breathing/bobbing actor.
 */
export type AnimalDef = {
  id: string;
  world: WorldId;
  names: Record<'tr' | 'en', string> & Partial<Record<Lang, string>>;
  soundLabel: string;
  food: string;
  foodIcon: string;
  feedLabel: string;
  color: string;
  art: ImageSourcePropType;
  mouth: { x: number; y: number; width: number; angle: string };
  anchors: { head: Anchor; eyes: Anchor; neck: Anchor };

  // optional
  /** Lowest point of the drawing (0–1). Art with empty space below the feet is moved down onto the shadow. */
  feet?: number;
  /** Recorded call. Without one, `soundLabel` is read aloud. */
  sound?: number;
  jaw?: { art: ImageSourcePropType; x: number; y: number; width: number; height: number } | null;
  /** Recorded name per language; text-to-speech is used where missing. */
  nameAudio?: Partial<Record<Lang, number>>;
  /** Real-world recording and photo for the "Gerçek" mode. */
  realSound?: number;
  realPhoto?: ImageSourcePropType;
  /** Baby for the "Bebeği annesine götür" game. */
  baby?: { art: ImageSourcePropType; names: Record<'tr' | 'en', string> };
};

const meadowAnimals: AnimalDef[] = [
  {
    id: 'crow',
    world: 'meadow',
    names: { tr: 'Karga', en: 'Crow', de: 'Krähe', ar: 'غراب' },
    soundLabel: 'Gak gak!',
    food: 'Mısır',
    foodIcon: '🌽',
    feedLabel: 'Kargayı besle',
    color: '#E5E3FA',
    mouth: { x: 0.801, y: 0.398, width: 0.176, angle: '-8deg' },
    jaw: { art: require('../assets/animals/crow-jaw.png'), x: 420, y: 220, width: 123, height: 42 },
    anchors: {
      head: { x: 0.57, y: 0.12, width: 0.24, angle: '-6deg' },
      eyes: { x: 0.72, y: 0.31, width: 0.30, angle: '-12deg' },
      neck: { x: 0.56, y: 0.50, width: 0.36, angle: '-4deg' },
    },
    art: require('../assets/animals/crow.png'),
    sound: require('../assets/sounds/crow.wav'),
  },
  {
    id: 'cat',
    world: 'meadow',
    names: { tr: 'Kedi', en: 'Cat', de: 'Katze', ar: 'قطة' },
    soundLabel: 'Miyav!',
    food: 'Mama',
    foodIcon: '🥣',
    feedLabel: 'Kediyi besle',
    color: '#FBE8D7',
    mouth: { x: 0.470, y: 0.454, width: 0.100, angle: '0deg' },
    jaw: null,
    anchors: {
      head: { x: 0.47, y: 0.14, width: 0.24 },
      eyes: { x: 0.47, y: 0.37, width: 0.40 },
      neck: { x: 0.47, y: 0.56, width: 0.38 },
    },
    art: require('../assets/animals/cat.png'),
    sound: require('../assets/sounds/cat.wav'),
  },
  {
    id: 'dog',
    world: 'meadow',
    names: { tr: 'Köpek', en: 'Dog', de: 'Hund', ar: 'كلب' },
    soundLabel: 'Hav!',
    food: 'Mama',
    foodIcon: '🥣',
    feedLabel: 'Köpeği besle',
    color: '#F7E9CF',
    mouth: { x: 0.516, y: 0.464, width: 0.112, angle: '0deg' },
    jaw: null,
    anchors: {
      head: { x: 0.51, y: 0.07, width: 0.26 },
      eyes: { x: 0.52, y: 0.32, width: 0.40 },
      neck: { x: 0.51, y: 0.54, width: 0.40 },
    },
    art: require('../assets/animals/dog.png'),
    sound: require('../assets/sounds/dog.wav'),
  },
  {
    id: 'duck',
    world: 'meadow',
    names: { tr: 'Ördek', en: 'Duck', de: 'Ente', ar: 'بطة' },
    soundLabel: 'Vak vak!',
    food: 'Bezelye',
    foodIcon: '🫛',
    feedLabel: 'Ördeği besle',
    color: '#F8EDC6',
    mouth: { x: 0.757, y: 0.380, width: 0.183, angle: '-10deg' },
    jaw: { art: require('../assets/animals/duck-jaw.png'), x: 388, y: 199, width: 130, height: 52 },
    anchors: {
      head: { x: 0.55, y: 0.08, width: 0.24, angle: '-4deg' },
      eyes: { x: 0.67, y: 0.29, width: 0.30, angle: '-12deg' },
      neck: { x: 0.56, y: 0.49, width: 0.36 },
    },
    art: require('../assets/animals/duck.png'),
    sound: require('../assets/sounds/duck.wav'),
  },
];

export const animals: AnimalDef[] = [...meadowAnimals, ...packAnimals];

export type Animal = AnimalDef;

export function animalName(animal: AnimalDef, lang: Lang) {
  return animal.names[lang] ?? animal.names.en;
}


export function animalsIn(world: WorldId) {
  return animals.filter((animal) => animal.world === world);
}
