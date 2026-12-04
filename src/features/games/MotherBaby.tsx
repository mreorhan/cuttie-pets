import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { AnimalDef } from '../../animals';
import { useLocked, useUnlockedAnimals } from '../../premium';
import { colors } from '../../theme';
import { gameInfo } from './games';
import { ChoiceCard, GameShell, GameUnavailable, optionsFor, shuffle, useAnimalSounds, useTimers } from './kit';

type WithBaby = AnimalDef & { baby: NonNullable<AnimalDef['baby']> };

function Game({ pool, onRestart }: { pool: AnimalDef[]; onRestart: () => void }) {
  const parents = pool.filter((animal): animal is WithBaby => Boolean(animal.baby));
  const rounds = Math.min(4, parents.length);
  const [plan] = useState(() => shuffle(parents).slice(0, rounds).map((target) => ({ target, options: optionsFor(target, parents) })));
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const play = useAnimalSounds(pool);
  const later = useTimers();
  const current = plan[round];

  function choose(animal: AnimalDef) {
    if (animal.id !== current.target.id) return false;
    setSolved(true);
    play(animal);
    later(() => {
      setSolved(false);
      setRound((value) => value + 1);
    }, 1400);
    return true;
  }

  return (
    <GameShell id="mother-baby" rounds={rounds} round={round} done={round >= rounds} onRestart={onRestart}>
      {current && (
        <View style={styles.body}>
          <View style={styles.stage}>
            <Image source={current.target.baby.art} resizeMode="contain" style={styles.baby} />
            <Text style={styles.question}>
              {solved ? `${current.target.baby.names.tr} annesini buldu!` : `${current.target.baby.names.tr} annesini arıyor`}
            </Text>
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

export function MotherBaby() {
  const [seed, setSeed] = useState(0);
  const locked = useLocked('game:mother-baby');
  const pool = useUnlockedAnimals();
  if (locked) return <GameUnavailable id="mother-baby" reason="locked" />;
  if (!gameInfo('mother-baby').isAvailable(pool)) return <GameUnavailable id="mother-baby" reason="soon" />;
  return <Game key={seed} pool={pool} onRestart={() => setSeed((value) => value + 1)} />;
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: 16 },
  stage: { flex: 1, borderRadius: 30, backgroundColor: '#F8EDC6', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 8 },
  baby: { width: '60%', flex: 1 },
  question: { fontSize: 19, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  options: { flexDirection: 'row', gap: 10 },
  art: { width: '100%', height: 96 },
});
