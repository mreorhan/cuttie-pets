// Normalized times and mouth openings measured from the bundled voice recordings.
export type VoiceShape = { duration: number; times: number[]; mouth: number[] };

export const voiceTiming: Partial<Record<string, VoiceShape>> = {
  crow: {
    duration: 780,
    times: [0, 0.0577, 0.109, 0.1603, 0.2115, 0.2628, 0.3141, 0.3654, 0.4167, 0.4679, 0.5192, 0.5705, 0.6218, 0.6731, 0.7244, 0.7756, 0.8269, 0.8782, 1],
    mouth: [0, 0.0, 0.48, 1.0, 0.65, 0.9, 0.36, 0.18, 0.0, 0.0, 0.14, 0.59, 1.0, 0.97, 1.0, 0.53, 0.0, 0.0, 0],
  },
  cat: {
    duration: 1270,
    times: [0, 0.0354, 0.0669, 0.0984, 0.1299, 0.1614, 0.1929, 0.2244, 0.2559, 0.2874, 0.3189, 0.3504, 0.3819, 0.4134, 0.4449, 0.4764, 0.5079, 0.5394, 0.5709, 0.6024, 0.6339, 0.6654, 0.6969, 0.7284, 0.7599, 0.7914, 0.8228, 0.8543, 0.8858, 0.9173, 1],
    mouth: [0, 0.0, 0.0, 0.0, 0.35, 0.62, 0.81, 0.88, 1.0, 0.86, 1.0, 0.7, 0.72, 1.0, 1.0, 0.82, 0.63, 0.74, 0.77, 0.44, 0.52, 0.46, 0.18, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0],
  },
  dog: {
    duration: 355,
    times: [0, 0.1268, 0.2394, 0.3521, 0.4648, 0.5774, 0.6901, 1],
    mouth: [0, 0.61, 1.0, 1.0, 0.73, 0.0, 0.0, 0],
  },
  duck: {
    duration: 972,
    times: [0, 0.0463, 0.0874, 0.1286, 0.1697, 0.2109, 0.2521, 0.2932, 0.3344, 0.3755, 0.4167, 0.4578, 0.499, 0.5401, 0.5813, 0.6224, 0.6636, 0.7047, 0.7459, 0.787, 0.8282, 0.8693, 0.9105, 1],
    mouth: [0, 0.0, 0.7, 0.98, 1.0, 1.0, 1.0, 0.85, 0.37, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.23, 0.36, 0.85, 0.89, 0.74, 0.0, 0.0, 0],
  },
};

/** Mouth pattern for sounds that have not been measured (new animals, real recordings). */
export const genericVoice: VoiceShape = {
  duration: 900,
  times: [0, 0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 1],
  mouth: [0, 0.8, 0.4, 1, 0.5, 0.9, 0.3, 0, 0],
};

export function voiceShapeFor(id: string, useMeasured = true): VoiceShape {
  return (useMeasured && voiceTiming[id]) || genericVoice;
}
