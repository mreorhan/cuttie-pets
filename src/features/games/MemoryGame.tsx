import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { AnimalDef } from '../../animals';
import { useReducedMotion } from '../../components/ui';
import { feedback } from '../../feedback';
import { useLocked, useUnlockedAnimals } from '../../premium';
import { colors } from '../../theme';
import { GameShell, GameUnavailable, shuffle, useAnimalSounds, useTimers } from './kit';

const pairs = 3;
const columns = 3;

type Card = { key: string; animal: AnimalDef };

function MemoryCard({ card, open, matched, size, onPress }: { card: Card; open: boolean; matched: boolean; size: number; onPress: () => void }) {
  const reduced = useReducedMotion();
  const [flip] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(flip, { toValue: open ? 1 : 0, duration: reduced ? 0 : 260, useNativeDriver: true }).start();
  }, [open, flip, reduced]);

  const squash = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.05, 1] });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? card.animal.names.tr : 'Kapalı kart'}
      accessibilityState={{ disabled: open }}
      onPress={onPress}
      disabled={open}
      style={{ width: size, height: size * 1.2 }}
    >
      <Animated.View style={[styles.card, { transform: [{ scaleX: squash }] }]}>
        <Animated.View style={[styles.face, styles.back, { opacity: flip.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [1, 1, 0, 0] }) }]}>
          <Ionicons name="paw" size={size * 0.38} color="#FFFAEF" />
        </Animated.View>
        <Animated.View style={[styles.face, { backgroundColor: card.animal.color, opacity: flip.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [0, 0, 1, 1] }) }]}>
          <Image source={card.animal.art} resizeMode="contain" style={styles.art} />
          {matched && <Ionicons name="checkmark-circle" size={22} color={colors.leaf} style={styles.matched} />}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function Game({ pool, onRestart }: { pool: AnimalDef[]; onRestart: () => void }) {
  const [cards] = useState<Card[]>(() => {
    const chosen = shuffle(pool).slice(0, pairs);
    return shuffle(chosen.flatMap((animal) => [{ key: `${animal.id}-a`, animal }, { key: `${animal.id}-b`, animal }]));
  });
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const play = useAnimalSounds(pool);
  const later = useTimers();
  const { width } = useWindowDimensions();
  const size = Math.min(150, (Math.min(width, 620) - 40 - (columns - 1) * 12) / columns);

  function press(card: Card) {
    if (openKeys.length >= 2) return;
    feedback.tap();
    const next = [...openKeys, card.key];
    setOpenKeys(next);
    if (next.length < 2) return;
    const [first, second] = next.map((key) => cards.find((item) => item.key === key)!);
    if (first.animal.id === second.animal.id) {
      later(() => {
        feedback.success();
        play(first.animal);
        setMatched((value) => [...value, first.animal.id]);
        setOpenKeys([]);
      }, 350);
    } else {
      later(() => {
        feedback.nope();
        setOpenKeys([]);
      }, 900);
    }
  }

  return (
    <GameShell id="memory" rounds={pairs} round={matched.length} done={matched.length >= pairs} onRestart={onRestart}>
      <View style={styles.grid}>
        {cards.map((card) => {
          const isMatched = matched.includes(card.animal.id);
          return (
            <MemoryCard
              key={card.key}
              card={card}
              size={size}
              open={isMatched || openKeys.includes(card.key)}
              matched={isMatched}
              onPress={() => press(card)}
            />
          );
        })}
      </View>
    </GameShell>
  );
}

export function MemoryGame() {
  const [seed, setSeed] = useState(0);
  const pool = useUnlockedAnimals();
  if (useLocked('game:memory')) return <GameUnavailable id="memory" reason="locked" />;
  return <Game key={seed} pool={pool} onRestart={() => setSeed((value) => value + 1)} />;
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', alignContent: 'center' },
  card: { flex: 1 },
  face: { ...StyleSheet.absoluteFill, borderRadius: 22, alignItems: 'center', justifyContent: 'center', padding: 8 },
  back: { backgroundColor: colors.leaf, borderBottomWidth: 3, borderColor: '#33584A' },
  art: { width: '100%', height: '100%' },
  matched: { position: 'absolute', top: 6, right: 6 },
});
