import Ionicons from '@expo/vector-icons/Ionicons';
import { type AudioPlayer, useAudioPlayer } from 'expo-audio';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AnimalActor } from './src/AnimalActor';
import { animals } from './src/animals';
import { voiceTiming } from './src/voiceTiming';

const ink = '#233B32';
const cream = '#FFF9EE';
const crunchSound = require('./assets/sounds/crunch.wav');
const meadow = require('./assets/meadow.jpg');
const spriteSize = 600;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduced(enabled);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}

function restartSound(player: AudioPlayer, token: RefObject<number>, action: number) {
  player.seekTo(0).then(() => {
    if (token.current === action) player.play();
  }).catch(() => {});
}

function Game() {
  const [selected, setSelected] = useState(0);
  const [muted, setMuted] = useState(false);
  const [stageHeight, setStageHeight] = useState(0);
  const [reaction, setReaction] = useState<'voice' | 'feed'>();
  const animal = animals[selected];
  const { width, height, fontScale } = useWindowDimensions();
  const compact = height < 730;
  const reduced = useReducedMotion();
  const artSize = Math.min(width * 0.73, (stageHeight || 390) * 0.69, 352);
  const mouth = animal.mouth;

  const voice = useAudioPlayer(animal.sound, { keepAudioSessionActive: false });
  const crunch = useAudioPlayer(crunchSound, { keepAudioSessionActive: false });
  const token = useRef(0);
  const pending = useRef<Animated.CompositeAnimation | null>(null);
  const [gesture] = useState(() => new Animated.Value(0));
  const [chew] = useState(() => new Animated.Value(0));
  const [speech] = useState(() => new Animated.Value(0));
  const voiceShape = voiceTiming[animal.id];
  const jaw = reaction === 'voice'
    ? speech.interpolate({ inputRange: voiceShape.times, outputRange: voiceShape.mouth })
    : chew.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const [food] = useState(() => new Animated.Value(0));

  useEffect(() => () => {
    token.current++;
    pending.current?.stop();
  }, []);

  function stopReaction() {
    token.current++;
    pending.current?.stop();
    pending.current = null;
    gesture.setValue(0);
    chew.setValue(0);
    speech.setValue(0);
    food.setValue(0);
    setReaction(undefined);
    voice.pause();
    crunch.pause();
  }

  function startReaction(animation: Animated.CompositeAnimation, action: number) {
    pending.current = animation;
    animation.start(({ finished }) => {
      if (finished && token.current === action) {
        pending.current = null;
        setReaction(undefined);
      }
    });
  }

  function openJaw(hold: number) {
    return Animated.sequence([
      Animated.timing(chew, { toValue: 1, duration: 52, useNativeDriver: true }),
      Animated.delay(hold),
      Animated.timing(chew, { toValue: 0, duration: 62, useNativeDriver: true }),
    ]);
  }

  function tilt() {
    if (reduced) return Animated.delay(0);
    return Animated.sequence([
      Animated.timing(gesture, { toValue: 1, duration: 155, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(gesture, { toValue: 0, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]);
  }

  function speak() {
    stopReaction();
    const action = token.current;
    setReaction('voice');
    if (!muted) restartSound(voice, token, action);

    startReaction(Animated.parallel([
      tilt(),
      Animated.timing(speech, {
        toValue: 1,
        duration: voiceShape.duration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]), action);
  }

  function feed() {
    if (reaction === 'feed') return;
    stopReaction();
    const action = token.current;
    setReaction('feed');

    const offer = Animated.timing(food, {
      toValue: 1,
      duration: reduced ? 100 : 340,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    pending.current = offer;
    offer.start(({ finished }) => {
      if (!finished || token.current !== action) return;
      if (!muted) restartSound(crunch, token, action);
      startReaction(
        Animated.parallel([
          tilt(),
          Animated.sequence([openJaw(30), openJaw(30), openJaw(35)]),
          Animated.timing(food, { toValue: 2, duration: 520, useNativeDriver: true }),
        ]),
        action,
      );
    });
  }

  function selectAnimal(next: number) {
    if (next === selected) return;
    stopReaction();
    setSelected(next);
  }

  function toggleSound() {
    stopReaction();
    setMuted(!muted);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={[styles.page, compact && styles.compactPage]}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Ionicons name="paw" size={22} color="#FFFAEF" />
            </View>
            <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={styles.title}>
              Minik Dostlar
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Oyun sesi"
            accessibilityState={{ checked: !muted }}
            onPress={toggleSound}
            style={({ pressed }) => [styles.sound, pressed && styles.pressed]}
          >
            <Ionicons name={muted ? 'volume-mute-outline' : 'volume-high-outline'} size={25} color={ink} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${animal.name} sesini çal`}
          onPress={speak}
          onLayout={({ nativeEvent }) => setStageHeight(nativeEvent.layout.height)}
          style={styles.stage}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}>
            <Image source={meadow} resizeMode="stretch" style={styles.meadow} fadeDuration={0} />
            <View style={styles.nameTag}>
              <View style={[styles.nameDot, { backgroundColor: animal.color }]} />
              <Text maxFontSizeMultiplier={1.3} style={styles.nameText}>{animal.name}</Text>
            </View>

            <View style={[styles.artArea, compact && styles.compactArtArea]}>
              <AnimalActor
                key={animal.id}
                animal={animal}
                size={artSize}
                availableWidth={Math.min(width, 620) - (compact ? 28 : 40)}
                availableLift={Math.max(30, (stageHeight || 390) * (compact ? .82 : .85) - artSize * .86 - 28)}
                reduced={reduced}
                busy={reaction !== undefined}
                gesture={gesture}
              >
                <Animated.View
                  style={[
                    styles.mouth,
                    {
                      left: (mouth.x - mouth.width / 2) * artSize,
                      top: (mouth.y - mouth.width * 0.25) * artSize,
                      width: mouth.width * artSize,
                      height: mouth.width * artSize * 0.5,
                      opacity: jaw.interpolate({ inputRange: [0, 0.18, 1], outputRange: [0, 0, 1] }),
                      transform: [{ rotate: mouth.angle }, { scaleY: jaw }],
                    },
                  ]}
                />
                {animal.jaw && (
                  <Animated.Image
                    source={animal.jaw.art}
                    fadeDuration={0}
                    style={{
                      position: 'absolute',
                      left: animal.jaw.x * artSize / spriteSize,
                      top: animal.jaw.y * artSize / spriteSize,
                      width: animal.jaw.width * artSize / spriteSize,
                      height: animal.jaw.height * artSize / spriteSize,
                      opacity: jaw.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 1] }),
                      transform: [{ translateY: Animated.multiply(jaw, artSize * 0.035) }],
                    }}
                  />
                )}
                {reaction === 'feed' && (
                  <>
                    <Animated.Text
                      allowFontScaling={false}
                      style={[
                        styles.flyingFood,
                        {
                          left: mouth.x * artSize - 20,
                          top: mouth.y * artSize - 20,
                          opacity: food.interpolate({ inputRange: [0, 0.08, 0.88, 1, 2], outputRange: [0, 1, 1, 0, 0] }),
                          transform: [
                            { translateX: food.interpolate({ inputRange: [0, 1, 2], outputRange: [artSize * 0.23, 0, 0] }) },
                            { translateY: food.interpolate({ inputRange: [0, 1, 2], outputRange: [artSize * 0.45, 0, 0] }) },
                          ],
                        },
                      ]}
                    >
                      {animal.foodIcon}
                    </Animated.Text>
                    <Animated.View
                      style={[
                        styles.heart,
                        {
                          opacity: food.interpolate({ inputRange: [0, 1, 1.22, 1.72, 2], outputRange: [0, 0, 1, 1, 0] }),
                          transform: [{ translateY: food.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 0, reduced ? 0 : -22] }) }],
                        },
                      ]}
                    >
                      <Ionicons name="heart" size={33} color="#E77C89" />
                    </Animated.View>
                  </>
                )}
              </AnimalActor>
            </View>

            <View style={styles.tip}>
              <Ionicons
                name={reaction === 'voice' ? 'musical-notes' : reaction === 'feed' ? 'heart' : 'hand-left-outline'}
                size={17}
                color="#477661"
              />
              <Text maxFontSizeMultiplier={1.3} style={styles.tipText}>
                {reaction === 'voice' ? animal.soundLabel : reaction === 'feed' ? 'Hap hap!' : 'Dokun, sesimi duy!'}
              </Text>
            </View>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={animal.feedLabel}
          onPress={feed}
          style={({ pressed }) => [styles.feed, compact && styles.compactFeed, pressed && styles.pressed]}
        >
          <View style={styles.foodIcon}>
            <Text allowFontScaling={false} style={styles.foodEmoji}>{animal.foodIcon}</Text>
          </View>
          <View style={styles.feedCopy}>
            <Text maxFontSizeMultiplier={1.35} style={styles.feedTitle}>{animal.feedLabel}</Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.feedDetail}>{animal.food}</Text>
          </View>
          <Ionicons name="chevron-forward" size={21} color="#6B5423" />
        </Pressable>

        <View style={styles.picker}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.35} style={styles.pickerTitle}>Hayvan seç</Text>
          <View style={styles.animalRow}>
            {animals.map((item, index) => {
              const active = selected === index;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  accessibilityState={{ selected: active }}
                  onPress={() => selectAnimal(index)}
                  style={({ pressed }) => [
                    styles.animalTile,
                    compact && styles.compactTile,
                    { backgroundColor: item.color },
                    active && styles.selectedTile,
                    pressed && styles.pressed,
                  ]}
                >
                  <Image source={item.art} style={[styles.thumbnail, compact && styles.compactThumbnail]} fadeDuration={0} />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit={fontScale > 1}
                    maxFontSizeMultiplier={1.3}
                    style={styles.animalLabel}
                  >
                    {item.name}
                  </Text>
                  {active && (
                    <View style={styles.check}>
                      <Ionicons name="checkmark" size={10} color="white" />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: cream },
  page: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  compactPage: { gap: 9, paddingTop: 4, paddingBottom: 5, paddingHorizontal: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#47745B', alignItems: 'center', justifyContent: 'center' },
  title: { flexShrink: 1, fontSize: 26, fontWeight: '900', color: ink, letterSpacing: -0.75 },
  sound: { width: 48, height: 48, borderRadius: 18, backgroundColor: '#F0EDDF', alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
  stage: { flex: 1, minHeight: 199, backgroundColor: '#BFDFCE', borderRadius: 31, overflow: 'hidden' },
  meadow: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  nameTag: { position: 'absolute', left: 15, top: 15, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, minHeight: 34, borderRadius: 20, backgroundColor: '#FFF9EEEF' },
  nameDot: { width: 10, height: 10, borderRadius: 5 },
  nameText: { fontSize: 13, fontWeight: '800', color: ink },
  artArea: { position: 'absolute', bottom: '15%', left: 0, right: 0, alignItems: 'center' },
  compactArtArea: { bottom: '18%' },
  mouth: { position: 'absolute', borderRadius: 100, backgroundColor: '#542A32' },
  flyingFood: { position: 'absolute', width: 40, height: 42, fontSize: 30, textAlign: 'center' },
  heart: { position: 'absolute', top: '11%', right: '3%' },
  tip: { position: 'absolute', alignSelf: 'center', bottom: 12, minHeight: 37, borderRadius: 20, backgroundColor: '#FFF9EEF2', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 },
  tipText: { fontSize: 14, fontWeight: '800', color: ink },
  feed: { minHeight: 66, paddingHorizontal: 12, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F9DD86', borderColor: '#E8BF63', borderBottomWidth: 2, borderRadius: 22 },
  compactFeed: { minHeight: 58, paddingVertical: 5 },
  foodIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: '#FFF0BB', alignItems: 'center', justifyContent: 'center' },
  foodEmoji: { fontSize: 24 },
  feedCopy: { flex: 1, gap: 1 },
  feedTitle: { color: '#413520', fontSize: 17, fontWeight: '900' },
  feedDetail: { color: '#6C561F', fontSize: 12, fontWeight: '700' },
  picker: { gap: 8 },
  pickerTitle: { fontSize: 17, fontWeight: '900', color: ink, letterSpacing: -0.2 },
  animalRow: { flexDirection: 'row', gap: 8 },
  animalTile: { flex: 1, minHeight: 81, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  compactTile: { minHeight: 65, paddingVertical: 2 },
  selectedTile: { borderColor: '#547367' },
  thumbnail: { width: 48, height: 48, resizeMode: 'contain' },
  compactThumbnail: { width: 38, height: 38 },
  animalLabel: { color: ink, fontSize: 12, fontWeight: '800' },
  check: { position: 'absolute', top: 4, right: 4, backgroundColor: '#47745B', width: 15, height: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
