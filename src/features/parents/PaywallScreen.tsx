import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ParentalGate } from '../../components/ParentalGate';
import { premiumHighlights } from '../../premium';
import { actions, useAppState } from '../../state/store';
import { colors } from '../../theme';

/**
 * Store purchases are not wired yet. This screen lists what premium unlocks;
 * the purchase button goes here once StoreKit / Play Billing is added. In
 * development builds a switch flips the premium flag for testing.
 */
function Paywall() {
  const premium = useAppState((state) => state.premium);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={() => router.back()} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text allowFontScaling={false} style={styles.hero}>🌟</Text>
        <Text accessibilityRole="header" style={styles.title}>Minik Dostlar Premium</Text>
        <Text style={styles.subtitle}>Reklam yok, veri toplama yok.</Text>

        <View style={styles.list}>
          {premiumHighlights.map((item) => (
            <View key={item.title} style={styles.item}>
              <Text allowFontScaling={false} style={styles.itemIcon}>{item.icon}</Text>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemDetail}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.buy, premium && styles.owned]}>
          <Text style={styles.buyText}>{premium ? 'Premium açık' : 'Satın alma yakında'}</Text>
        </View>

        {__DEV__ && (
          <View style={styles.dev}>
            <Text style={styles.devText}>Geliştirici: premium açık</Text>
            <Switch value={premium} onValueChange={actions.setPremium} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function PaywallScreen() {
  const [open, setOpen] = useState(false);
  if (!open) return <ParentalGate reason="Satın alma ekranı için lütfen soruyu cevaplayın." onPass={() => setOpen(true)} />;
  return <Paywall />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 12 },
  close: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
  content: { paddingHorizontal: 24, paddingBottom: 32, gap: 12, alignItems: 'center', maxWidth: 560, width: '100%', alignSelf: 'center' },
  hero: { fontSize: 64 },
  title: { fontSize: 28, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 15, fontWeight: '600', color: '#4F6158', textAlign: 'center' },
  list: { alignSelf: 'stretch', gap: 10, marginTop: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, backgroundColor: 'white' },
  itemIcon: { fontSize: 30 },
  itemText: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 16, fontWeight: '900', color: colors.ink },
  itemDetail: { fontSize: 13, fontWeight: '600', color: '#5E6E66' },
  buy: { alignSelf: 'stretch', minHeight: 60, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E8E2CF', marginTop: 10 },
  owned: { backgroundColor: '#CFE6D8' },
  buyText: { fontSize: 18, fontWeight: '900', color: colors.ink },
  dev: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, padding: 12, borderRadius: 16, backgroundColor: '#FFF3C4' },
  devText: { fontSize: 14, fontWeight: '700', color: '#6C561F' },
});
