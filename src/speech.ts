import { type AudioPlayer, createAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';

import { animalName, type AnimalDef } from './animals';
import { language, type Lang } from './i18n';

let clip: AudioPlayer | null = null;

function releaseClip() {
  clip?.remove();
  clip = null;
}

/**
 * Says an animal's name in each language, in order. A recorded clip from
 * `nameAudio` is used when the animal has one for that language; otherwise
 * the device's text-to-speech voice reads it.
 */
export function sayNames(animal: AnimalDef, langs: Lang[]) {
  stopNames();
  const queue = [...langs];

  function next() {
    const lang = queue.shift();
    if (!lang) return;
    const recorded = animal.nameAudio?.[lang];
    if (recorded) {
      releaseClip();
      const player = createAudioPlayer(recorded, { keepAudioSessionActive: false });
      clip = player;
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (!status.didJustFinish) return;
        subscription.remove();
        if (clip === player) next();
      });
      player.play();
      return;
    }
    Speech.speak(animalName(animal, lang), {
      language: language(lang).speech,
      rate: 0.85,
      pitch: 1.1,
      onDone: next,
    });
  }

  next();
}

export function stopNames() {
  releaseClip();
  Speech.stop().catch(() => {});
}

/**
 * Plays an animal's call through text-to-speech when it has no recording:
 * the sound label ("Möö!") in a playful voice. `onDone` runs when it ends.
 */
export function saySound(animal: AnimalDef, onDone?: () => void) {
  stopNames();
  Speech.speak(animal.soundLabel, { language: 'tr-TR', rate: 0.9, pitch: 1.3, onDone });
}
