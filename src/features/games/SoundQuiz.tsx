import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { AnimalDef } from '../../animals';
import { useLocked, useUnlockedAnimals } from '../../premium';
import { colors } from '../../theme';
import { ChoiceCard, GameShell, GameUnavailable, optionsFor, shuffle, useAnimalSounds, useTimers } from './kit';

const rounds = 5;

function makeRounds(animals: AnimalDef[]) {
  const list: { target: AnimalDef; options: AnimalDef[] }[] = [];
  let pool: AnimalDef[] = [];
  while (list.length < rounds) {
    if (!pool.length) pool = shuffle(animals);
    const target = pool.pop()!;
    if (list.length && list[list.length - 1].target.id === target.id) continue;
    list.push({ target, options: optionsFor(target, animals) });
  }
  return list;
}

function Game({ pool, onRestart }: { pool: AnimalDef[]; onRestart: () => void }) {
  const [plan] = useState(() => makeRounds(pool));
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const play = useAnimalSounds(pool);
  const later = useTimers();
  const current = plan[round];

  useEffect(() => {
    if (current) later(() => play(current.target), 450);
  }, [current, later, play]);

  function choose(animal: AnimalDef) {
    if (animal.id !== current.target.id) return false;
    setSolved(true);
    play(animal);
    later(() => {
      setSolved(false);
      setRound((value) => value + 1);
    }, 1300);
    return true;
  }

  return (
    <GameShell id="sound-quiz" rounds={rounds} round={round} done={round >= rounds} onRestart={onRestart}>
      {current && (
        <View style={styles.body}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sesi tekrar dinle"
            onPress={() => play(current.target)}
            style={({ pressed }) => [styles.speaker, pressed && styles.pressed]}
          >
            <Ionicons name="volume-high" size={64} color="white" />
            <Text style={styles.speakerText}>{solved ? current.target.soundLabel : 'Kim dedi?'}</Text>
          </Pressable>
          <View style={styles.options}>
            {current.options.map((animal) => (
              <ChoiceCard key={`${round}-${animal.id}`} label={animal.names.tr} color={animal.color} disabled={solved} onChoose={() => choose(animal)}>
                <Image source={animal.art} style={styles.art} resizeMode="contain" />
                <Text style={styles.name}>{animal.names.tr}</Text>
              </ChoiceCard>
            ))}
          </View>
        </View>
      )}
    </GameShell>
  );
}

export function SoundQuiz() {
  const [seed, setSeed] = useState(0);
  const pool = useUnlockedAnimals();
  if (useLocked('game:sound-quiz')) return <GameUnavailable id="sound-quiz" reason="locked" />;
  return <Game key={seed} pool={pool} onRestart={() => setSeed((value) => value + 1)} />;
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'space-evenly', gap: 20 },
  speaker: { alignSelf: 'center', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.leaf, alignItems: 'center', justifyContent: 'center', gap: 6 },
  speakerText: { color: 'white', fontSize: 18, fontWeight: '900' },
  pressed: { opacity: 0.74 },
  options: { flexDirection: 'row', gap: 10 },
  art: { width: '100%', height: 90 },
  name: { fontSize: 15, fontWeight: '900', color: colors.ink },
});
