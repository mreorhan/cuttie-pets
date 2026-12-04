import Ionicons from '@expo/vector-icons/Ionicons';
import { type AudioPlayer, createAudioPlayer } from 'expo-audio';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AnimalDef } from '../../animals';
import { useReducedMotion } from '../../components/ui';
import { feedback } from '../../feedback';
import { saySound, stopNames } from '../../speech';
import { actions, getAppState } from '../../state/store';
import { colors } from '../../theme';
import { gameInfo, type GameId } from './games';

export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Target plus `count - 1` other animals, in random order. */
export function optionsFor(target: AnimalDef, pool: AnimalDef[], count = 3) {
  return shuffle([target, ...shuffle(pool.filter((animal) => animal.id !== target.id)).slice(0, count - 1)]);
}

/** One preloaded player per animal sound (speech for animals without a recording); respects the global mute switch. */
export function useAnimalSounds(list: AnimalDef[]) {
  const players = useRef(new Map<string, AudioPlayer>());

  useEffect(() => {
    const map = players.current;
    for (const animal of list) {
      if (animal.sound && !map.has(animal.id)) map.set(animal.id, createAudioPlayer(animal.sound, { keepAudioSessionActive: false }));
    }
    return () => {
      map.forEach((player) => player.remove());
      map.clear();
    };
  }, [list]);

  const stopAll = useCallback(() => {
    players.current.forEach((player) => player.pause());
    stopNames();
  }, []);
  useFocusEffect(useCallback(() => stopAll, [stopAll]));

  return useCallback((animal: AnimalDef) => {
    if (getAppState().muted) return;
    stopAll();
    const player = players.current.get(animal.id);
    if (!player) {
      saySound(animal);
      return;
    }
    player.seekTo(0).then(() => player.play()).catch(() => {});
  }, [stopAll]);
}

function Celebration({ onAgain }: { onAgain: () => void }) {
  const reduced = useReducedMotion();
  const [pop] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [pop]);

  return (
    <View style={styles.celebrate}>
      <Animated.Text allowFontScaling={false} style={[styles.party, { transform: [{ scale: pop }] }]}>🎉</Animated.Text>
      <Text accessibilityRole="header" style={styles.bravo}>Aferin!</Text>
      <Text style={styles.bravoDetail}>Harika oynadın!</Text>
      <View style={styles.celebrateActions}>
        <Pressable accessibilityRole="button" onPress={onAgain} style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
          <Ionicons name="refresh" size={22} color="#413520" />
          <Text style={styles.primaryText}>Tekrar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
          <Ionicons name="grid-outline" size={20} color={colors.ink} />
          <Text style={styles.secondaryText}>Oyunlar</Text>
        </Pressable>
      </View>
    </View>
  );
}

/**
 * Frame shared by every game: back button, title, round stars and the
 * celebration that awards the game's sticker. `children` receives a key that
 * changes on "Tekrar" so the game can reset itself by remounting.
 */
export function GameShell({ id, rounds, round, done, onRestart, children }: {
  id: GameId;
  rounds: number;
  round: number;
  done: boolean;
  onRestart: () => void;
  children: ReactNode;
}) {
  const info = gameInfo(id);
  const awarded = useRef(false);

  useEffect(() => {
    if (done && !awarded.current) {
      awarded.current = true;
      feedback.success();
      actions.winGame(id);
      // The celebration screen already tells the child; no balloon on the play screen afterwards.
      actions.clearFreshSticker();
    }
    if (!done) awarded.current = false;
  }, [done, id]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={26} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>{info.icon} {info.title}</Text>
        </View>
        <View style={styles.stars} accessibilityLabel={`${Math.min(round, rounds)} / ${rounds}`}>
          {Array.from({ length: rounds }, (_, index) => (
            <Ionicons key={index} name={index < round ? 'star' : 'star-outline'} size={22} color={index < round ? '#E9B53C' : '#C9C2AA'} />
          ))}
        </View>
        <View style={styles.body}>{done ? <Celebration onAgain={onRestart} /> : children}</View>
      </View>
    </SafeAreaView>
  );
}

/** A big tappable card that wiggles on a wrong answer and bounces on a right one. */
export function ChoiceCard({ label, onChoose, children, color, disabled }: {
  label: string;
  onChoose: () => boolean;
  children: ReactNode;
  color?: string;
  disabled?: boolean;
}) {
  const [motion] = useState(() => new Animated.Value(0));
  const [kind, setKind] = useState<'right' | 'wrong'>();

  function press() {
    const right = onChoose();
    setKind(right ? 'right' : 'wrong');
    if (right) feedback.success();
    else feedback.nope();
    motion.setValue(0);
    Animated.timing(motion, { toValue: 1, duration: right ? 420 : 380, easing: Easing.linear, useNativeDriver: true }).start();
  }

  const transform = kind === 'wrong'
    ? [{ translateX: motion.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -9, 9, -6, 4, 0] }) }]
    : [{ scale: motion.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.12, 1] }) }];

  return (
    <Animated.View style={[styles.choiceWrap, { transform }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [styles.choice, color ? { backgroundColor: color } : null, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  page: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 12, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8 },
  back: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 24, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  stars: { flexDirection: 'row', gap: 4, justifyContent: 'center' },
  body: { flex: 1 },
  pressed: { opacity: 0.74 },
  celebrate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  party: { fontSize: 96 },
  bravo: { fontSize: 34, fontWeight: '900', color: colors.ink },
  bravoDetail: { fontSize: 16, fontWeight: '700', color: '#4F6158' },
  celebrateActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  primary: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 22, minHeight: 58, borderRadius: 22, backgroundColor: colors.sun, borderBottomWidth: 2, borderColor: colors.sunEdge },
  primaryText: { fontSize: 18, fontWeight: '900', color: '#413520' },
  secondary: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, minHeight: 58, borderRadius: 22, backgroundColor: colors.chip },
  secondaryText: { fontSize: 17, fontWeight: '800', color: colors.ink },
  choiceWrap: { flex: 1 },
  choice: { flex: 1, minHeight: 110, borderRadius: 24, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', padding: 8, borderBottomWidth: 3, borderColor: '#E6DFC9' },
});

/** Timers that are cleared when the game unmounts (back button mid-round). */
export function useTimers() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const set = timers.current;
    return () => set.forEach(clearTimeout);
  }, []);
  return useCallback((run: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      run();
    }, ms);
    timers.current.add(timer);
  }, []);
}

/** Shown when a game is opened while locked or before its content exists. */
export function GameUnavailable({ id, reason }: { id: GameId; reason: 'locked' | 'soon' }) {
  const info = gameInfo(id);
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => router.back()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <Ionicons name="chevron-back" size={26} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>{info.icon} {info.title}</Text>
        </View>
        <View style={styles.celebrate}>
          <Text allowFontScaling={false} style={styles.party}>{reason === 'locked' ? '🔒' : '🌱'}</Text>
          <Text style={styles.bravo}>{reason === 'locked' ? 'Bu oyun kilitli' : 'Yakında'}</Text>
          <Text style={styles.bravoDetail}>{reason === 'locked' ? 'Bir büyüğünden yardım iste.' : 'Yeni hayvanlar yolda!'}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
