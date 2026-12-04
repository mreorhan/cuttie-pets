import { StyleSheet, Text, View } from 'react-native';

import type { AnimalDef } from '../../animals';
import type { AccessoryId } from '../../state/store';

export const accessories: { id: AccessoryId; icon: string; label: string; anchor: keyof AnimalDef['anchors']; scale: number; dx?: number }[] = [
  { id: 'hat', icon: '🎩', label: 'Şapka', anchor: 'head', scale: 1 },
  { id: 'crown', icon: '👑', label: 'Taç', anchor: 'head', scale: 0.95 },
  { id: 'bow', icon: '🎀', label: 'Kurdele', anchor: 'head', scale: 0.7, dx: 0.32 },
  { id: 'glasses', icon: '👓', label: 'Gözlük', anchor: 'eyes', scale: 1 },
  { id: 'scarf', icon: '🧣', label: 'Atkı', anchor: 'neck', scale: 0.85 },
];

/** Draws the worn accessory in the artwork's coordinates, so it follows every move of the animal. */
export function Accessory({ animal, id, artSize }: { animal: AnimalDef; id: AccessoryId; artSize: number }) {
  const item = accessories.find((entry) => entry.id === id);
  if (!item) return null;
  const anchor = animal.anchors[item.anchor];
  const size = anchor.width * artSize * item.scale;
  const centerX = (anchor.x + (item.dx ?? 0) * anchor.width) * artSize;
  // Hats sit on top of the head; glasses and scarves are centered on their anchor.
  const top = item.anchor === 'head' ? anchor.y * artSize - size * 0.78 : anchor.y * artSize - size / 2;

  return (
    <View
      pointerEvents="none"
      style={[styles.box, { left: centerX - size / 2, top, width: size, height: size, transform: [{ rotate: anchor.angle ?? '0deg' }] }]}
    >
      <Text allowFontScaling={false} style={{ fontSize: size * 0.82, lineHeight: size, textAlign: 'center' }}>{item.icon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
