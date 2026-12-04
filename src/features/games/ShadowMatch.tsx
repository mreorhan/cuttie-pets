import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import type { AnimalDef } from '../../animals';
import { useLocked, useUnlockedAnimals } from '../../premium';
import { colors } from '../../theme';
import { ChoiceCard, GameShell, GameUnavailable, optionsFor, shuffle, useAnimalSounds, useTimers } from './kit';

const rounds = 4;

function Game({ pool, onRestart }: { pool: AnimalDef[]; onRestart: () => void }) {
  const [plan] = useState(() => shuffle(pool).concat(shuffle(pool)).slice(0, rounds).map((target) => ({ target, options: optionsFor(target, pool) })));
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [reveal] = useState(() => new Animated.Value(0));
  const play = useAnimalSounds(pool);
  const later = useTimers();
  const current = plan[round];

  useEffect(() => {
    reveal.setValue(0);
  }, [round, reveal]);

  function choose(animal: AnimalDef) {
    if (animal.id !== current.target.id) return false;
    setSolved(true);
    play(animal);
    Animated.timing(reveal, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    later(() => {
      setSolved(false);
      setRound((value) => value + 1);
    }, 1500);
    return true;
  }

  return (
    <GameShell id="shadow-match" rounds={rounds} round={round} done={round >= rounds} onRestart={onRestart}>
      {current && (
        <View style={styles.body}>
          <View style={styles.stage} accessibilityLabel="Bu gölge kimin?">
            <View style={styles.figure}>
              <Image source={current.target.art} resizeMode="contain" tintColor="#2F3D37" style={styles.shadow} />
              <Animated.Image source={current.target.art} resizeMode="contain" style={[styles.shadow, styles.overlay, { opacity: reveal }]} />
            </View>
            <Text style={styles.question}>{solved ? current.target.names.tr : 'Bu gölge kimin?'}</Text>
          </View>
          <View style={styles.options}>
            {current.options.map((animal) => (
              <ChoiceCard key={`${round}-${animal.id}`} label={animal.names.tr} color={animal.color} disabled={solved} onChoose={() => choose(animal)}>
                <Image source={animal.art} style={styles.art} resizeMode="contain" />
              </ChoiceCard>
            ))}
          </View>
        </View>
      )}
    </GameShell>
  );
}

export function ShadowMatch() {
  const [seed, setSeed] = useState(0);
  const pool = useUnlockedAnimals();
  if (useLocked('game:shadow-match')) return <GameUnavailable id="shadow-match" reason="locked" />;
  return <Game key={seed} pool={pool} onRestart={() => setSeed((value) => value + 1)} />;
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: 16 },
  stage: { flex: 1, borderRadius: 30, backgroundColor: '#D9ECE2', alignItems: 'center', justifyContent: 'center', padding: 16 },
  figure: { flex: 1, width: '100%' },
  shadow: { width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFill },
  question: { fontSize: 20, fontWeight: '900', color: colors.ink },
  options: { flexDirection: 'row', gap: 10 },
  art: { width: '100%', height: 96 },
});
