import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { feedback } from '../feedback';
import { colors } from '../theme';

function makeQuestion() {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  const answer = a * b;
  const options = new Set([answer]);
  while (options.size < 4) {
    const offset = (1 + Math.floor(Math.random() * 6)) * (Math.random() < 0.5 ? -1 : 1);
    if (answer + offset > 0) options.add(answer + offset);
  }
  return { a, b, answer, options: [...options].sort((x, y) => x - y) };
}

/**
 * Grown-ups only: a multiplication a toddler cannot solve, in front of
 * settings and the paywall (Apple Kids category, guideline 1.3).
 */
export function ParentalGate({ onPass, reason }: { onPass: () => void; reason: string }) {
  const [question, setQuestion] = useState(makeQuestion);
  const [wrong, setWrong] = useState(false);

  function choose(value: number) {
    if (value === question.answer) {
      feedback.success();
      onPass();
      return;
    }
    feedback.nope();
    setWrong(true);
    setQuestion(makeQuestion());
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Geri dön"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}
      >
        <Ionicons name="close" size={26} color={colors.ink} />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.badge}>
          <Ionicons name="lock-closed" size={26} color="#FFFAEF" />
        </View>
        <Text accessibilityRole="header" style={styles.title}>Ebeveyn alanı</Text>
        <Text style={styles.detail}>{reason}</Text>
        <Text style={styles.question}>{question.a} × {question.b} = ?</Text>
        {wrong && <Text style={styles.wrong}>Bir daha deneyin.</Text>}
        <View style={styles.options}>
          {question.options.map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={String(value)}
              onPress={() => choose(value)}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            >
              <Text style={styles.optionText}>{value}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  close: { alignSelf: 'flex-end', margin: 16, width: 48, height: 48, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  body: { flex: 1, alignItems: 'center', paddingHorizontal: 28, gap: 12, maxWidth: 520, width: '100%', alignSelf: 'center' },
  badge: { width: 60, height: 60, borderRadius: 22, backgroundColor: colors.leaf, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  title: { fontSize: 26, fontWeight: '900', color: colors.ink },
  detail: { fontSize: 15, fontWeight: '600', color: '#4F6158', textAlign: 'center' },
  question: { fontSize: 40, fontWeight: '900', color: colors.ink, marginTop: 18, fontVariant: ['tabular-nums'] },
  wrong: { fontSize: 14, fontWeight: '700', color: '#B4505E' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 12 },
  option: { width: 120, height: 64, borderRadius: 20, backgroundColor: colors.sun, borderBottomWidth: 2, borderColor: colors.sunEdge, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontSize: 24, fontWeight: '900', color: '#413520', fontVariant: ['tabular-nums'] },
});
