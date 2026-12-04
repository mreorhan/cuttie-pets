import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { colors } from '../theme';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduced(enabled);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}

/** A small horizontal wiggle, used for "not now" (locked item, wrong answer) without any scolding. */
export function useShake() {
  const [value] = useState(() => new Animated.Value(0));
  function shake() {
    value.setValue(0);
    Animated.sequence([
      Animated.timing(value, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(value, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(value, { toValue: 0.6, duration: 80, useNativeDriver: true }),
      Animated.timing(value, { toValue: 0, duration: 70, useNativeDriver: true }),
    ]).start();
  }
  const style = { transform: [{ translateX: value.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) }] };
  return { shake, style };
}

export function IconButton({ icon, label, ...props }: { icon: keyof typeof Ionicons.glyphMap; label: string } & PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      {...props}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={23} color={colors.ink} />
    </Pressable>
  );
}

export function LockBadge({ size = 18 }: { size?: number }) {
  return (
    <View style={[styles.lock, { width: size, height: size, borderRadius: size / 2 }]}>
      <Ionicons name="lock-closed" size={size * 0.58} color="white" />
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
  lock: { position: 'absolute', top: 3, right: 3, backgroundColor: colors.lock, alignItems: 'center', justifyContent: 'center' },
});
