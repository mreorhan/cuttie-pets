import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ParentalGate } from '../../components/ParentalGate';
import { languages } from '../../i18n';
import { isLocked } from '../../premium';
import { actions, useAppState } from '../../state/store';
import { colors } from '../../theme';

function Row({ title, detail, children }: { title: string; detail?: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {detail && <Text style={styles.rowDetail}>{detail}</Text>}
      </View>
      {children}
    </View>
  );
}

function Settings() {
  const premium = useAppState((state) => state.premium);
  const secondLang = useAppState((state) => state.secondLang);
  const realMode = useAppState((state) => state.realMode);
  const muted = useAppState((state) => state.muted);
  const languagesLocked = isLocked('languages', premium);
  const realLocked = isLocked('realMode', premium);

  function confirmReset() {
    Alert.alert('İlerleme sıfırlansın mı?', 'Çıkartmalar, oyun yıldızları ve aksesuarlar silinir. Bu geri alınamaz.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sıfırla', style: 'destructive', onPress: actions.resetProgress },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Ebeveyn ayarları</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={() => router.back()} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <Ionicons name="close" size={26} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/paywall')}
          style={({ pressed }) => [styles.premiumCard, premium && styles.premiumOn, pressed && styles.pressed]}
        >
          <Text allowFontScaling={false} style={styles.premiumIcon}>{premium ? '🌟' : '🔓'}</Text>
          <View style={styles.rowText}>
            <Text style={styles.premiumTitle}>{premium ? 'Premium açık' : 'Premium\'u keşfet'}</Text>
            <Text style={styles.rowDetail}>Hayvan paketleri, diller, gerçek mod, tüm oyunlar ve bakım</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.ink} />
        </Pressable>

        <Text style={styles.section}>Çok dilli mod</Text>
        <Text style={styles.sectionDetail}>
          Hayvana dokununca sesinden sonra adı önce Türkçe, sonra seçilen dilde söylenir.
          {languagesLocked ? ' Premium ile açılır.' : ''}
        </Text>
        <View style={styles.langs}>
          {[{ code: null, label: 'Kapalı', flag: '🔇' }, ...languages.filter((lang) => lang.code !== 'tr')].map((lang) => {
            const active = secondLang === lang.code;
            const disabled = languagesLocked && lang.code !== null;
            return (
              <Pressable
                key={lang.code ?? 'off'}
                accessibilityRole="radio"
                accessibilityState={{ checked: active, disabled }}
                disabled={disabled}
                onPress={() => actions.setSecondLang(lang.code as typeof secondLang)}
                style={({ pressed }) => [styles.lang, active && styles.langOn, disabled && styles.disabled, pressed && styles.pressed]}
              >
                <Text allowFontScaling={false} style={styles.flag}>{lang.flag}</Text>
                <Text style={styles.langText}>{lang.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Oyun</Text>
        <View style={styles.card}>
          <Row title="Ses" detail="Hayvan sesleri ve konuşma">
            <Switch value={!muted} onValueChange={(on) => actions.setMuted(!on)} />
          </Row>
          <Row title="Gerçek ses ve fotoğraf" detail={realLocked ? 'Premium ile açılır' : 'Kayıtları olan hayvanlarda çalışır'}>
            <Switch value={realMode && !realLocked} disabled={realLocked} onValueChange={actions.setRealMode} />
          </Row>
        </View>

        <Pressable accessibilityRole="button" onPress={confirmReset} style={({ pressed }) => [styles.reset, pressed && styles.pressed]}>
          <Ionicons name="trash-outline" size={18} color="#A2414F" />
          <Text style={styles.resetText}>İlerlemeyi sıfırla</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ParentsScreen() {
  const [open, setOpen] = useState(false);
  if (!open) return <ParentalGate reason="Ayarlar için lütfen soruyu cevaplayın." onPass={() => setOpen(true)} />;
  return <Settings />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 26, fontWeight: '900', color: colors.ink },
  close: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
  content: { padding: 20, gap: 10, maxWidth: 620, width: '100%', alignSelf: 'center' },
  premiumCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 22, backgroundColor: colors.sun, borderBottomWidth: 2, borderColor: colors.sunEdge },
  premiumOn: { backgroundColor: '#CFE6D8', borderColor: '#8DB9A0' },
  premiumIcon: { fontSize: 30 },
  premiumTitle: { fontSize: 17, fontWeight: '900', color: '#413520' },
  section: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: 14 },
  sectionDetail: { fontSize: 14, fontWeight: '600', color: '#4F6158' },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lang: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 46, borderRadius: 16, backgroundColor: colors.chip, borderWidth: 2, borderColor: 'transparent' },
  langOn: { borderColor: colors.leaf, backgroundColor: '#E3F0E8' },
  disabled: { opacity: 0.45 },
  flag: { fontSize: 20 },
  langText: { fontSize: 15, fontWeight: '800', color: colors.ink },
  card: { borderRadius: 22, backgroundColor: 'white', paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  rowDetail: { fontSize: 13, fontWeight: '600', color: '#5E6E66' },
  reset: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginTop: 18, paddingHorizontal: 14, minHeight: 44, borderRadius: 16, backgroundColor: '#F8E3E5' },
  resetText: { fontSize: 15, fontWeight: '800', color: '#A2414F' },
});
