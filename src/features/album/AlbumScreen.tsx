import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { animalsIn } from '../../animals';
import { LockBadge } from '../../components/ui';
import { isWorldLocked, useUnlockedAnimals } from '../../premium';
import { useAppState } from '../../state/store';
import { colors } from '../../theme';
import { worlds } from '../../worlds';
import { games } from '../games/games';
import { animalSticker, gameSticker, stickerKinds, stickerProgress } from './stickers';

function Sticker({ icon, label, earned, progress }: { icon: string; label: string; earned: boolean; progress?: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${earned ? 'kazanıldı' : progress ?? 'henüz yok'}`}
      style={[styles.sticker, earned ? styles.earned : styles.empty]}
    >
      <Text allowFontScaling={false} style={[styles.stickerIcon, !earned && styles.ghost]}>{icon}</Text>
      {earned && (
        <View style={styles.star}>
          <Ionicons name="star" size={11} color="white" />
        </View>
      )}
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.stickerLabel}>{earned ? label : progress ?? label}</Text>
    </View>
  );
}

export function AlbumScreen() {
  const stickers = useAppState((state) => state.stickers);
  const counts = useAppState((state) => state.counts);
  const premium = useAppState((state) => state.premium);
  const unlocked = useUnlockedAnimals();
  const total = unlocked.length * stickerKinds.length + games.length;
  const earned = stickers.filter((id) => id.startsWith('game:') || unlocked.some((animal) => id.startsWith(`${animal.id}:`))).length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => router.back()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <Ionicons name="chevron-back" size={26} color={colors.ink} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>Albümüm</Text>
          <View style={styles.count}>
            <Ionicons name="star" size={15} color="#E9B53C" />
            <Text style={styles.countText}>{earned} / {total}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {worlds.map((world) => {
            const locked = isWorldLocked(world.id, premium);
            return (
              <View key={world.id} style={styles.worldSection}>
                <View style={styles.worldHeader}>
                  <Text accessibilityRole="header" style={styles.section}>{world.icon} {world.name}</Text>
                  {locked && <LockBadge size={20} />}
                </View>
                {animalsIn(world.id).map((animal) => (
                  <View key={animal.id} style={[styles.pageCard, { backgroundColor: animal.color }, locked && styles.lockedCard]}>
                    <Image source={animal.art} resizeMode="contain" style={styles.portrait} />
                    <View style={styles.pageBody}>
                      <Text style={styles.animalName}>{animal.names.tr}</Text>
                      <View style={styles.row}>
                        {stickerKinds.map(({ kind, label, icon }) => {
                          const { done, total: goal } = stickerProgress({ counts }, animal.id, kind);
                          return (
                            <Sticker
                              key={kind}
                              icon={icon(animal)}
                              label={label}
                              earned={stickers.includes(animalSticker(animal.id, kind))}
                              progress={`${done}/${goal}`}
                            />
                          );
                        })}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            );
          })}

          <Text accessibilityRole="header" style={styles.section}>Oyun çıkartmaları</Text>
          <View style={[styles.row, styles.gameRow]}>
            {games.map((game) => (
              <Sticker key={game.id} icon={game.icon} label={game.title} earned={stickers.includes(gameSticker(game.id))} />
            ))}
          </View>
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
  pressed: { opacity: 0.74 },
  title: { flex: 1, fontSize: 26, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, minHeight: 34, borderRadius: 17, backgroundColor: colors.chip },
  countText: { fontSize: 14, fontWeight: '800', color: colors.ink, fontVariant: ['tabular-nums'] },
  list: { gap: 12, paddingBottom: 24 },
  pageCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 24 },
  portrait: { width: 76, height: 76 },
  pageBody: { flex: 1, gap: 8 },
  animalName: { fontSize: 18, fontWeight: '900', color: colors.ink },
  row: { flexDirection: 'row', gap: 8 },
  gameRow: { flexWrap: 'wrap' },
  section: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: 6 },
  worldSection: { gap: 10 },
  worldHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lockedCard: { opacity: 0.55 },
  sticker: { width: 72, height: 78, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
  earned: { backgroundColor: 'white', borderBottomWidth: 3, borderColor: '#E6DFC9' },
  empty: { backgroundColor: '#FFFFFF66', borderWidth: 2, borderStyle: 'dashed', borderColor: '#0000001F' },
  stickerIcon: { fontSize: 30 },
  ghost: { opacity: 0.25 },
  star: { position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#E9B53C', alignItems: 'center', justifyContent: 'center' },
  stickerLabel: { fontSize: 11, fontWeight: '800', color: colors.ink, maxWidth: 66 },
});
