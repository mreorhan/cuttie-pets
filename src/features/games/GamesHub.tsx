import Ionicons from '@expo/vector-icons/Ionicons';
import { type Href, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LockBadge, useShake } from '../../components/ui';
import { feedback } from '../../feedback';
import { isLocked, useUnlockedAnimals } from '../../premium';
import { useAppState } from '../../state/store';
import { colors } from '../../theme';
import { type GameInfo, games } from './games';

function GameTile({ game }: { game: GameInfo }) {
  const premium = useAppState((state) => state.premium);
  const locked = isLocked(game.feature, premium);
  const pool = useUnlockedAnimals();
  const available = game.isAvailable(pool);
  const won = useAppState((state) => state.gamesWon[game.id] ?? 0);
  const { shake, style } = useShake();

  function open() {
    if (locked || !available) {
      feedback.nope();
      shake();
      return;
    }
    feedback.tap();
    router.push(`/games/${game.id}` as Href);
  }

  return (
    <Animated.View style={[styles.tileWrap, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${game.title}. ${game.hint}${locked ? '. Kilitli' : !available ? '. Yakında' : ''}`}
        onPress={open}
        style={({ pressed }) => [styles.tile, { backgroundColor: game.color }, (locked || !available) && styles.dim, pressed && styles.pressed]}
      >
        <Text allowFontScaling={false} style={styles.icon}>{game.icon}</Text>
        <Text style={styles.tileTitle}>{game.title}</Text>
        <Text style={styles.tileHint}>{available ? game.hint : 'Yakında'}</Text>
        {won > 0 && (
          <View style={styles.won}>
            <Ionicons name="star" size={13} color="#E9B53C" />
            <Text style={styles.wonText}>{won}</Text>
          </View>
        )}
        {locked && <LockBadge size={24} />}
      </Pressable>
    </Animated.View>
  );
}

export function GamesHub() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => router.back()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <Ionicons name="chevron-back" size={26} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>Oyunlar</Text>
        </View>
        <ScrollView contentContainerStyle={styles.grid}>
          {games.map((game) => <GameTile key={game.id} game={game} />)}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  page: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8 },
  back: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingBottom: 20 },
  tileWrap: { width: '47.5%', flexGrow: 1 },
  tile: { minHeight: 168, borderRadius: 26, padding: 16, justifyContent: 'flex-end', gap: 3 },
  dim: { opacity: 0.72 },
  pressed: { opacity: 0.74 },
  icon: { fontSize: 46, marginBottom: 'auto' },
  tileTitle: { fontSize: 18, fontWeight: '900', color: colors.ink },
  tileHint: { fontSize: 13, fontWeight: '700', color: '#4F6158' },
  won: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 10, backgroundColor: '#FFF9EEDD' },
  wonText: { fontSize: 12, fontWeight: '800', color: colors.ink },
});
