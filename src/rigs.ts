import type { ImageSourcePropType } from 'react-native';

type Motion = 'wing' | 'tail' | 'leftEar' | 'rightEar' | 'leftPaw' | 'rightPaw' | 'birdFeet' | 'walkA' | 'walkB';
type Box = readonly [left: number, top: number, width: number, height: number];
export type Piece = { source: ImageSourcePropType; box: Box; pivot: readonly [number, number]; motion: Motion };
type Rig = { body: ImageSourcePropType; blink: { source: ImageSourcePropType; box: Box }; pieces: readonly Piece[] };
export type RiggedId = 'crow' | 'cat' | 'dog' | 'duck';

export const rigs: Record<RiggedId, Rig> = {
  crow: {
    body: require('../assets/animals/rig/crow-body.png'),
    blink: { source: require('../assets/animals/rig/crow-blink.png'), box: [333, 135, 168, 107] },
    pieces: [
      { source: require('../assets/animals/rig/crow-wing.png'), box: [88, 300, 263, 164], pivot: [324, 332], motion: 'wing' },
      { source: require('../assets/animals/rig/crow-feet.png'), box: [218, 489, 242, 101], pivot: [302, 497], motion: 'birdFeet' },
    ],
  },
  cat: {
    body: require('../assets/animals/rig/cat-body.png'),
    blink: { source: require('../assets/animals/rig/cat-blink.png'), box: [172, 180, 219, 76] },
    pieces: [
      { source: require('../assets/animals/rig/cat-tail.png'), box: [412, 366, 110, 200], pivot: [425, 533], motion: 'tail' },
      { source: require('../assets/animals/rig/cat-left-paw.png'), box: [192, 488, 98, 96], pivot: [230, 498], motion: 'leftPaw' },
      { source: require('../assets/animals/rig/cat-right-paw.png'), box: [282, 487, 95, 97], pivot: [327, 496], motion: 'rightPaw' },
    ],
  },
  dog: {
    body: require('../assets/animals/rig/dog-body.png'),
    blink: { source: require('../assets/animals/rig/dog-blink.png'), box: [198, 151, 224, 81] },
    pieces: [
      { source: require('../assets/animals/rig/dog-tail.png'), box: [47, 352, 97, 172], pivot: [132, 485], motion: 'tail' },
      { source: require('../assets/animals/rig/dog-left-ear.png'), box: [38, 53, 175, 276], pivot: [181, 78], motion: 'leftEar' },
      { source: require('../assets/animals/rig/dog-right-ear.png'), box: [397, 52, 167, 279], pivot: [415, 80], motion: 'rightEar' },
      { source: require('../assets/animals/rig/dog-left-paw.png'), box: [186, 473, 112, 118], pivot: [240, 490], motion: 'leftPaw' },
      { source: require('../assets/animals/rig/dog-right-paw.png'), box: [307, 475, 123, 117], pivot: [363, 492], motion: 'rightPaw' },
    ],
  },
  duck: {
    body: require('../assets/animals/rig/duck-body.png'),
    blink: { source: require('../assets/animals/rig/duck-blink.png'), box: [313, 123, 164, 103] },
    pieces: [
      { source: require('../assets/animals/rig/duck-wing.png'), box: [134, 308, 195, 145], pivot: [291, 318], motion: 'wing' },
      { source: require('../assets/animals/rig/duck-feet.png'), box: [159, 479, 268, 113], pivot: [245, 488], motion: 'birdFeet' },
    ],
  },
};

type WalkPiece = Omit<Piece, 'motion'> & { motion: 'walkA' | 'walkB' | 'tail' };
export const walkRigs: Record<'cat' | 'dog', { body: ImageSourcePropType; pieces: readonly WalkPiece[] }> = {
  cat: {
    body: require('../assets/animals/rig/cat-profile-body.png'),
    pieces: [
      { source: require('../assets/animals/rig/cat-profile-back-tail.png'), box: [63, 189, 125, 166], pivot: [163, 325], motion: 'tail' },
      { source: require('../assets/animals/rig/cat-profile-far-back.png'), box: [181, 401, 79, 108], pivot: [205, 416], motion: 'walkB' },
      { source: require('../assets/animals/rig/cat-profile-far-front.png'), box: [347, 373, 89, 142], pivot: [375, 410], motion: 'walkA' },
      { source: require('../assets/animals/rig/cat-profile-near-back.png'), box: [114, 353, 110, 161], pivot: [181, 376], motion: 'walkA' },
      { source: require('../assets/animals/rig/cat-profile-near-front.png'), box: [279, 370, 89, 144], pivot: [317, 393], motion: 'walkB' },
    ],
  },
  dog: {
    body: require('../assets/animals/rig/dog-profile-body.png'),
    pieces: [
      { source: require('../assets/animals/rig/dog-profile-back-tail.png'), box: [62, 202, 101, 156], pivot: [145, 330], motion: 'tail' },
      { source: require('../assets/animals/rig/dog-profile-far-back.png'), box: [167, 402, 90, 109], pivot: [200, 419], motion: 'walkB' },
      { source: require('../assets/animals/rig/dog-profile-far-front.png'), box: [350, 384, 95, 135], pivot: [387, 412], motion: 'walkA' },
      { source: require('../assets/animals/rig/dog-profile-near-back.png'), box: [88, 349, 133, 171], pivot: [155, 378], motion: 'walkA' },
      { source: require('../assets/animals/rig/dog-profile-near-front.png'), box: [278, 371, 89, 158], pivot: [319, 392], motion: 'walkB' },
    ],
  },
};

export function isRigged(id: string): id is RiggedId {
  return id in rigs;
}
