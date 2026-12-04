import Ionicons from '@expo/vector-icons/Ionicons';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { LockBadge, useShake } from '../../components/ui';
import { feedback } from '../../feedback';
import type { AccessoryId } from '../../state/store';
import { colors } from '../../theme';
import { accessories } from './Accessory';

export type CareAction = 'feed' | 'wash' | 'sleep' | 'play' | 'dressUp';

export type CareItem = { id: CareAction; icon: string; label: string; a11y: string; locked: boolean; active?: boolean };

function CareButton({ item, compact, onPress }: { item: CareItem; compact: boolean; onPress: () => void }) {
  const { shake, style } = useShake();
  return (
    <Animated.View style={[styles.slot, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={item.a11y}
        accessibilityState={{ disabled: item.locked, selected: item.active }}
        onPress={() => {
          if (item.locked) {
            feedback.nope();
            shake();
            return;
          }
          feedback.tap();
          onPress();
        }}
        style={({ pressed }) => [
          styles.button,
          compact && styles.compactButton,
          item.active && styles.active,
          item.locked && styles.locked,
          pressed && styles.pressed,
        ]}
      >
        <Text allowFontScaling={false} style={[styles.icon, compact && styles.compactIcon]}>{item.icon}</Text>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.label}>{item.label}</Text>
        {item.locked && <LockBadge />}
      </Pressable>
    </Animated.View>
  );
}

export function CareBar({ items, compact, onAction }: { items: CareItem[]; compact: boolean; onAction: (id: CareAction) => void }) {
  return (
    <View style={styles.row}>
      {items.map((item) => <CareButton key={item.id} item={item} compact={compact} onPress={() => onAction(item.id)} />)}
    </View>
  );
}

export function DressPanel({ worn, compact, onWear, onClose }: {
  worn: AccessoryId | null;
  compact: boolean;
  onWear: (id: AccessoryId | null) => void;
  onClose: () => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Giydirmeyi kapat"
        onPress={onClose}
        style={({ pressed }) => [styles.back, compact && styles.compactButton, pressed && styles.pressed]}
      >
        <Ionicons name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      {accessories.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: worn === item.id }}
          onPress={() => {
            feedback.tap();
            onWear(worn === item.id ? null : item.id);
          }}
          style={({ pressed }) => [styles.slot, styles.button, compact && styles.compactButton, worn === item.id && styles.active, pressed && styles.pressed]}
        >
          <Text allowFontScaling={false} style={[styles.icon, compact && styles.compactIcon]}>{item.icon}</Text>
          <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.label}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 7 },
  slot: { flex: 1 },
  button: {
    minHeight: 68, borderRadius: 20, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 2,
    backgroundColor: colors.sun, borderBottomWidth: 2, borderColor: colors.sunEdge,
  },
  compactButton: { minHeight: 58, paddingVertical: 4 },
  back: { width: 40, minHeight: 68, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: '#CFE6D8', borderColor: '#8DB9A0' },
  locked: { backgroundColor: '#F2EBD6', borderColor: '#E0D5B6' },
  pressed: { opacity: 0.74 },
  icon: { fontSize: 26 },
  compactIcon: { fontSize: 22 },
  label: { fontSize: 12, fontWeight: '800', color: '#413520' },
});
