import Ionicons from '@expo/vector-icons/Ionicons';
import { type AudioPlayer, useAudioPlayer } from 'expo-audio';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimalActor } from '../../AnimalActor';
import { animalName, animals, animalsIn } from '../../animals';
import { IconButton, LockBadge, useReducedMotion, useShake } from '../../components/ui';
import { feedback } from '../../feedback';
import type { Lang } from '../../i18n';
import { isLocked, isWorldLocked } from '../../premium';
import { isRigged } from '../../rigs';
import { sayNames, saySound, stopNames } from '../../speech';
import { actions, useAppState } from '../../state/store';
import { colors } from '../../theme';
import { voiceShapeFor } from '../../voiceTiming';
import { type WorldId, world as worldInfo, worlds } from '../../worlds';
import { Accessory } from './Accessory';
import { CareBar, type CareAction, type CareItem, DressPanel } from './CareBar';
import { WorldBackdrop } from './WorldBackdrop';

const { ink, cream } = colors;
const crunchSound = require('../../../assets/sounds/crunch.wav');
const spriteSize = 600;
const bubbles = [
  { x: 0.18, y: 0.55, delay: 0, size: 1 },
  { x: 0.78, y: 0.48, delay: 0.12, size: 0.8 },
  { x: 0.34, y: 0.30, delay: 0.25, size: 0.7 },
  { x: 0.64, y: 0.66, delay: 0.35, size: 1.1 },
  { x: 0.50, y: 0.20, delay: 0.45, size: 0.9 },
  { x: 0.86, y: 0.75, delay: 0.55, size: 0.7 },
];

type Reaction = 'voice' | 'feed' | 'wash' | 'play';

function restartSound(player: AudioPlayer, token: RefObject<number>, action: number) {
  player.seekTo(0).then(() => {
    if (token.current === action) player.play();
  }).catch(() => {});
}

function WorldChip({ id, active, locked, onPress }: { id: WorldId; active: boolean; locked: boolean; onPress: () => boolean }) {
  const info = worldInfo(id);
  const { shake, style } = useShake();
  return (
    <Animated.View style={style}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel={`${info.name}${locked ? ', kilitli' : ''}`}
        accessibilityState={{ selected: active }}
        onPress={() => {
          if (!onPress()) shake();
        }}
        style={({ pressed }) => [styles.worldChip, active && styles.worldChipOn, locked && styles.worldChipLocked, pressed && styles.pressed]}
      >
        <Text allowFontScaling={false} style={styles.worldIcon}>{info.icon}</Text>
        <Text maxFontSizeMultiplier={1.25} style={styles.worldText}>{info.name}</Text>
        {locked && <LockBadge size={16} />}
      </Pressable>
    </Animated.View>
  );
}

export function PlayScreen() {
  const [selectedId, setSelectedId] = useState(animals[0].id);
  const [stageHeight, setStageHeight] = useState(0);
  const [reaction, setReaction] = useState<Reaction>();
  const [sleeping, setSleeping] = useState(false);
  const [dressing, setDressing] = useState(false);
  const animal = animals.find((item) => item.id === selectedId) ?? animals[0];
  const [shownWorld, setShownWorld] = useState<WorldId>(animal.world);
  const world = worldInfo(animal.world);
  const rigged = isRigged(animal.id);
  const { width, height, fontScale } = useWindowDimensions();
  const compact = height < 730;
  const reduced = useReducedMotion();
  const artSize = Math.min(width * 0.73, (stageHeight || 390) * 0.69, 352);
  const mouth = animal.mouth;

  const muted = useAppState((state) => state.muted);
  const premium = useAppState((state) => state.premium);
  const secondLang = useAppState((state) => state.secondLang);
  const realMode = useAppState((state) => state.realMode);
  const worn = useAppState((state) => state.wardrobe[animal.id] ?? null);
  const freshSticker = useAppState((state) => state.freshSticker);

  const realLocked = isLocked('realMode', premium);
  const hasReal = Boolean(animal.realSound || animal.realPhoto);
  const realOn = realMode && !realLocked && hasReal;
  const useRealSound = realOn && Boolean(animal.realSound);
  const voiceSource = useRealSound ? animal.realSound! : animal.sound ?? null;
  const extraLangs: Lang[] = secondLang && !isLocked('languages', premium) ? [secondLang] : [];

  const voice = useAudioPlayer(voiceSource, { keepAudioSessionActive: false });
  const crunch = useAudioPlayer(crunchSound, { keepAudioSessionActive: false });
  const token = useRef(0);
  const pending = useRef<Animated.CompositeAnimation | null>(null);
  const nameTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [gesture] = useState(() => new Animated.Value(0));
  const [chew] = useState(() => new Animated.Value(0));
  const [speech] = useState(() => new Animated.Value(0));
  const [food] = useState(() => new Animated.Value(0));
  const [effect] = useState(() => new Animated.Value(0));
  const [night] = useState(() => new Animated.Value(0));
  const [zzz] = useState(() => new Animated.Value(0));
  const voiceShape = voiceShapeFor(animal.id, !useRealSound);
  const jaw = reaction === 'voice'
    ? speech.interpolate({ inputRange: voiceShape.times, outputRange: voiceShape.mouth })
    : chew.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const realChip = useShake();

  function stopReaction() {
    token.current++;
    pending.current?.stop();
    pending.current = null;
    clearTimeout(nameTimer.current);
    stopNames();
    [gesture, chew, speech, food, effect].forEach((value) => value.setValue(0));
    setReaction(undefined);
    voice.pause();
    crunch.pause();
  }
  const stopRef = useRef(stopReaction);
  useEffect(() => {
    stopRef.current = stopReaction;
  });

  useEffect(() => () => {
    token.current++;
    pending.current?.stop();
    clearTimeout(nameTimer.current);
    stopNames();
  }, []);

  // Leaving for a game or the album stops whatever was playing.
  useFocusEffect(useCallback(() => () => stopRef.current(), []));

  useEffect(() => {
    if (!sleeping || reduced) {
      zzz.setValue(sleeping ? 0.5 : 0);
      return;
    }
    const loop = Animated.loop(Animated.timing(zzz, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => {
      loop.stop();
      zzz.setValue(0);
    };
  }, [sleeping, reduced, zzz]);

  useEffect(() => {
    if (!freshSticker) return;
    feedback.success();
    const timer = setTimeout(actions.clearFreshSticker, 3200);
    return () => clearTimeout(timer);
  }, [freshSticker]);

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

  function tilt(times = 1) {
    if (reduced) return Animated.delay(0);
    const once = () => Animated.sequence([
      Animated.timing(gesture, { toValue: 1, duration: 155, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(gesture, { toValue: 0, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]);
    return Animated.sequence(Array.from({ length: times }, once));
  }

  function sayName(langs: Lang[]) {
    if (muted || !langs.length) return;
    sayNames(animal, langs);
  }

  function speak() {
    if (sleeping) {
      wake();
      return;
    }
    stopReaction();
    const action = token.current;
    setReaction('voice');
    actions.track('listen', animal.id);
    if (!voiceSource) {
      // No recording yet: the sound label is read aloud, then the names follow.
      if (!muted) {
        saySound(animal, () => {
          if (token.current === action) sayName(['tr', ...extraLangs]);
        });
      }
    } else if (!muted) restartSound(voice, token, action);
    if (voiceSource && extraLangs.length) {
      nameTimer.current = setTimeout(() => {
        if (token.current === action) sayName(['tr', ...extraLangs]);
      }, voiceShape.duration + 180);
    }

    startReaction(Animated.parallel([
      tilt(),
      Animated.timing(speech, { toValue: 1, duration: voiceShape.duration, easing: Easing.linear, useNativeDriver: true }),
    ]), action);
  }

  function feed() {
    if (reaction === 'feed') return;
    stopReaction();
    const action = token.current;
    setReaction('feed');
    actions.track('feed', animal.id);

    const offer = Animated.timing(food, { toValue: 1, duration: reduced ? 100 : 340, easing: Easing.out(Easing.quad), useNativeDriver: true });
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

  function playEffect(kind: 'wash' | 'play', duration: number, wiggles: number) {
    stopReaction();
    const action = token.current;
    setReaction(kind);
    actions.track(kind, animal.id);
    startReaction(Animated.parallel([
      tilt(wiggles),
      Animated.timing(effect, { toValue: 1, duration: reduced ? duration / 2 : duration, easing: Easing.linear, useNativeDriver: true }),
    ]), action);
  }

  function sleep() {
    stopReaction();
    setSleeping(true);
    actions.track('sleep', animal.id);
    Animated.timing(night, { toValue: 1, duration: reduced ? 0 : 700, useNativeDriver: true }).start();
  }

  function wake() {
    setSleeping(false);
    Animated.timing(night, { toValue: 0, duration: reduced ? 0 : 450, useNativeDriver: true }).start();
  }

  function onCare(id: CareAction) {
    if (id !== 'sleep' && sleeping) wake();
    if (id === 'feed') feed();
    else if (id === 'wash') playEffect('wash', 1700, 3);
    else if (id === 'play') playEffect('play', 1500, 2);
    else if (id === 'sleep' && sleeping) wake();
    else if (id === 'sleep') sleep();
    else if (id === 'dressUp') setDressing(true);
  }

  function selectAnimal(next: string) {
    if (next === selectedId) return;
    stopReaction();
    if (sleeping) wake();
    setDressing(false);
    setSelectedId(next);
  }

  /** Shows a world's animals in the picker and puts its first animal on stage. Locked worlds only wiggle. */
  function openWorld(id: WorldId) {
    if (isWorldLocked(id, premium)) {
      feedback.nope();
      return false;
    }
    feedback.tap();
    setShownWorld(id);
    if (animal.world !== id) selectAnimal(animalsIn(id)[0].id);
    return true;
  }

  function toggleSound() {
    stopReaction();
    actions.setMuted(!muted);
  }

  function toggleReal() {
    if (realLocked) {
      feedback.nope();
      realChip.shake();
      return;
    }
    feedback.tap();
    actions.setRealMode(!realMode);
  }

  const careItems: CareItem[] = [
    { id: 'feed', icon: animal.foodIcon, label: 'Besle', a11y: animal.feedLabel, locked: isLocked('feed', premium) },
    { id: 'wash', icon: '🫧', label: 'Yıka', a11y: `${animal.names.tr} yıka`, locked: isLocked('wash', premium) },
    { id: 'sleep', icon: sleeping ? '☀️' : '🌙', label: sleeping ? 'Uyandır' : 'Uyut', a11y: sleeping ? 'Uyandır' : 'Uyut', locked: isLocked('sleep', premium), active: sleeping },
    { id: 'play', icon: '🎾', label: 'Oyna', a11y: `${animal.names.tr} ile oyna`, locked: isLocked('play', premium) },
    { id: 'dressUp', icon: '🎩', label: 'Giydir', a11y: 'Giydir', locked: isLocked('dressUp', premium) },
  ];

  const tipIcon = sleeping ? 'moon' : reaction === 'voice' ? 'musical-notes' : reaction ? 'heart' : 'hand-left-outline';
  const tipText = sleeping
    ? 'Şşş… uyuyor'
    : reaction === 'voice' ? animal.soundLabel
      : reaction === 'feed' ? 'Hap hap!'
        : reaction === 'wash' ? 'Şıpır şıpır!'
          : reaction === 'play' ? 'Yakala!'
            : 'Dokun, sesimi duy!';
  const shownNames = [animal.names.tr, ...extraLangs.map((lang) => animalName(animal, lang))].join(' · ');
  const pickerAnimals = animalsIn(shownWorld);
  const many = pickerAnimals.length > 5;

  const pickerTiles = pickerAnimals.map((item) => {
    const active = selectedId === item.id;
    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityLabel={item.names.tr}
        accessibilityState={{ selected: active }}
        onPress={() => selectAnimal(item.id)}
        style={({ pressed }) => [
          styles.animalTile,
          many && styles.fixedTile,
          compact && styles.compactTile,
          { backgroundColor: item.color },
          active && styles.selectedTile,
          pressed && styles.pressed,
        ]}
      >
        <Image source={item.art} style={[styles.thumbnail, compact && styles.compactThumbnail]} fadeDuration={0} />
        <Text numberOfLines={1} adjustsFontSizeToFit={fontScale > 1} maxFontSizeMultiplier={1.3} style={styles.animalLabel}>
          {item.names.tr}
        </Text>
        {active && (
          <View style={styles.check}>
            <Ionicons name="checkmark" size={10} color="white" />
          </View>
        )}
      </Pressable>
    );
  });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={[styles.page, compact && styles.compactPage]}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Ionicons name="paw" size={22} color="#FFFAEF" />
            </View>
            <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.4} style={styles.title}>
              Minik Dostlar
            </Text>
          </View>
          <IconButton icon="game-controller-outline" label="Oyunlar" onPress={() => router.push('/games')} />
          <IconButton icon="book-outline" label="Çıkartma albümü" onPress={() => router.push('/album')} />
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Oyun sesi"
            accessibilityState={{ checked: !muted }}
            onPress={toggleSound}
            style={({ pressed }) => [styles.sound, pressed && styles.pressed]}
          >
            <Ionicons name={muted ? 'volume-mute-outline' : 'volume-high-outline'} size={23} color={ink} />
          </Pressable>
          <IconButton icon="settings-outline" label="Ebeveyn ayarları" onPress={() => router.push('/parents')} />
        </View>

        <View style={styles.stage} onLayout={({ nativeEvent }) => setStageHeight(nativeEvent.layout.height)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={sleeping ? `${animal.names.tr} uyandır` : `${animal.names.tr} sesini çal`}
            onPress={speak}
            style={StyleSheet.absoluteFill}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}>
              <WorldBackdrop world={world} />

              <View style={[styles.artArea, compact && styles.compactArtArea]}>
                <AnimalActor
                  key={animal.id}
                  animal={animal}
                  size={artSize}
                  availableWidth={Math.min(width, 620) - (compact ? 28 : 40)}
                  availableLift={Math.max(30, (stageHeight || 390) * (compact ? .82 : .85) - artSize * .86 - 28)}
                  reduced={reduced}
                  busy={reaction !== undefined || dressing}
                  sleeping={sleeping}
                  gesture={gesture}
                  talk={!rigged && reaction === 'voice' ? jaw : undefined}
                >
                  {rigged && <Animated.View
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
                  />}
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
                  {worn && <Accessory animal={animal} id={worn} artSize={artSize} />}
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
                        <Ionicons name="heart" size={33} color={colors.heart} />
                      </Animated.View>
                    </>
                  )}
                  {reaction === 'wash' && bubbles.map((bubble, index) => {
                    const start = bubble.delay * 0.6;
                    return (
                      <Animated.Text
                        key={index}
                        allowFontScaling={false}
                        style={{
                          position: 'absolute',
                          left: bubble.x * artSize - 18,
                          top: bubble.y * artSize - 18,
                          fontSize: 30 * bubble.size,
                          opacity: effect.interpolate({ inputRange: [0, start, start + 0.08, 0.85, 1], outputRange: [0, 0, 1, 1, 0] }),
                          transform: [
                            { translateY: effect.interpolate({ inputRange: [0, start, 1], outputRange: [0, 0, reduced ? 0 : -artSize * 0.22] }) },
                            { scale: effect.interpolate({ inputRange: [0, start, start + 0.12, 1], outputRange: [0.3, 0.3, 1, 1.15] }) },
                          ],
                        }}
                      >
                        🫧
                      </Animated.Text>
                    );
                  })}
                </AnimalActor>
                {reaction === 'play' && (
                  <Animated.Text
                    allowFontScaling={false}
                    style={[styles.ball, {
                      opacity: effect.interpolate({ inputRange: [0, 0.05, 0.9, 1], outputRange: [0, 1, 1, 0] }),
                      transform: [
                        { translateX: effect.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-artSize * 0.6, 0, artSize * 0.6] }) },
                        {
                          translateY: effect.interpolate({
                            inputRange: [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1],
                            outputRange: [0, -artSize * 0.35, 0, -artSize * 0.5, 0, -artSize * 0.25, 0],
                          }),
                        },
                        { rotate: effect.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] }) },
                      ],
                    }]}
                  >
                    🎾
                  </Animated.Text>
                )}
              </View>

              <Animated.View style={[StyleSheet.absoluteFill, styles.night, { opacity: night }]} />
              {sleeping && [0, 0.33, 0.66].map((offset) => {
                const phase = Animated.modulo(Animated.add(zzz, offset), 1);
                return (
                  <Animated.Text
                    key={offset}
                    allowFontScaling={false}
                    style={[styles.zzz, {
                      fontSize: 18 + offset * 18,
                      opacity: phase.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                      transform: [
                        { translateX: phase.interpolate({ inputRange: [0, 1], outputRange: [0, 30] }) },
                        { translateY: phase.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) },
                      ],
                    }]}
                  >
                    z
                  </Animated.Text>
                );
              })}

              {realOn && animal.realPhoto && (
                <View style={styles.photoCard}>
                  <Image source={animal.realPhoto} resizeMode="cover" style={styles.photo} />
                </View>
              )}

              <View style={styles.tip}>
                <Ionicons name={tipIcon} size={17} color={colors.leafSoft} />
                <Text maxFontSizeMultiplier={1.3} style={styles.tipText}>{tipText}</Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Adını söyle: ${shownNames}`}
            onPress={() => {
              feedback.tap();
              sayName(['tr', ...extraLangs]);
            }}
            style={({ pressed }) => [styles.nameTag, pressed && styles.pressed]}
          >
            <View style={[styles.nameDot, { backgroundColor: animal.color }]} />
            <Text maxFontSizeMultiplier={1.3} style={styles.nameText}>{shownNames}</Text>
            <Ionicons name="volume-medium" size={14} color={colors.leafSoft} />
          </Pressable>

          <Animated.View style={[styles.realChipWrap, realChip.style]}>
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel="Gerçek ses ve fotoğraf"
              accessibilityState={{ checked: realOn, disabled: !hasReal || realLocked }}
              disabled={!hasReal && !realLocked}
              onPress={toggleReal}
              style={({ pressed }) => [styles.realChip, realOn && styles.realChipOn, !hasReal && !realLocked && styles.realChipOff, pressed && styles.pressed]}
            >
              <Ionicons name="camera" size={14} color={realOn ? 'white' : ink} />
              <Text maxFontSizeMultiplier={1.2} style={[styles.realText, realOn && styles.realTextOn]}>
                {hasReal || realLocked ? 'Gerçek' : 'Yakında'}
              </Text>
              {realLocked && <LockBadge size={15} />}
            </Pressable>
          </Animated.View>

          {freshSticker && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yeni çıkartma kazandın. Albümü aç"
              onPress={() => {
                actions.clearFreshSticker();
                router.push('/album');
              }}
              style={styles.stickerToast}
            >
              <Text allowFontScaling={false} style={styles.stickerStar}>⭐</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.stickerText}>Yeni çıkartma!</Text>
            </Pressable>
          )}
        </View>

        {dressing ? (
          <DressPanel
            worn={worn}
            compact={compact}
            onWear={(id) => {
              actions.wear(animal.id, id);
              stopReaction();
              const action = token.current;
              startReaction(tilt(), action);
            }}
            onClose={() => setDressing(false)}
          />
        ) : (
          <CareBar items={careItems} compact={compact} onAction={onCare} />
        )}

        <View style={styles.picker}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.worldRow} accessibilityRole="tablist" accessibilityLabel="Dünyalar">
            {worlds.map((item) => (
              <WorldChip
                key={item.id}
                id={item.id}
                active={shownWorld === item.id}
                locked={isWorldLocked(item.id, premium)}
                onPress={() => openWorld(item.id)}
              />
            ))}
          </ScrollView>
          {many ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.animalRow}>
              {pickerTiles}
            </ScrollView>
          ) : (
            <View style={styles.animalRow}>{pickerTiles}</View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: cream },
  page: { flex: 1, width: '100%', maxWidth: 620, alignSelf: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10 },
  compactPage: { gap: 9, paddingTop: 4, paddingBottom: 5, paddingHorizontal: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 40, height: 40, borderRadius: 15, backgroundColor: colors.leaf, alignItems: 'center', justifyContent: 'center' },
  title: { flexShrink: 1, fontSize: 23, fontWeight: '900', color: ink, letterSpacing: -0.75 },
  sound: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.74 },
  stage: { flex: 1, minHeight: 199, backgroundColor: '#BFDFCE', borderRadius: 31, overflow: 'hidden' },
  nameTag: { position: 'absolute', left: 15, top: 15, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, minHeight: 36, borderRadius: 20, backgroundColor: '#FFF9EEEF' },
  nameDot: { width: 10, height: 10, borderRadius: 5 },
  nameText: { fontSize: 13, fontWeight: '800', color: ink },
  realChipWrap: { position: 'absolute', right: 15, top: 15 },
  realChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, minHeight: 36, borderRadius: 20, backgroundColor: '#FFF9EEEF' },
  realChipOn: { backgroundColor: colors.leaf },
  realChipOff: { opacity: 0.6 },
  realText: { fontSize: 12, fontWeight: '800', color: ink },
  realTextOn: { color: 'white' },
  artArea: { position: 'absolute', bottom: '15%', left: 0, right: 0, alignItems: 'center' },
  compactArtArea: { bottom: '18%' },
  mouth: { position: 'absolute', borderRadius: 100, backgroundColor: '#542A32' },
  flyingFood: { position: 'absolute', width: 40, height: 42, fontSize: 30, textAlign: 'center' },
  heart: { position: 'absolute', top: '11%', right: '3%' },
  ball: { position: 'absolute', bottom: 0, fontSize: 34 },
  night: { backgroundColor: '#1B2550B8' },
  zzz: { position: 'absolute', top: '22%', right: '22%', color: '#FFF9EE', fontWeight: '900' },
  photoCard: { position: 'absolute', right: 15, top: 60, width: '34%', aspectRatio: 1, borderRadius: 20, overflow: 'hidden', borderWidth: 3, borderColor: 'white' },
  photo: { width: '100%', height: '100%' },
  tip: { position: 'absolute', alignSelf: 'center', bottom: 12, minHeight: 37, borderRadius: 20, backgroundColor: '#FFF9EEF2', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 },
  tipText: { fontSize: 14, fontWeight: '800', color: ink },
  stickerToast: { position: 'absolute', alignSelf: 'center', top: 60, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 40, borderRadius: 20, backgroundColor: colors.sun, borderBottomWidth: 2, borderColor: colors.sunEdge },
  stickerStar: { fontSize: 20 },
  stickerText: { fontSize: 14, fontWeight: '900', color: '#413520' },
  picker: { gap: 8 },
  worldRow: { flexDirection: 'row', gap: 6, paddingRight: 4 },
  worldChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, minHeight: 38, borderRadius: 19, backgroundColor: colors.chip, borderWidth: 2, borderColor: 'transparent' },
  worldChipOn: { borderColor: '#547367', backgroundColor: '#E3F0E8' },
  worldChipLocked: { opacity: 0.7 },
  worldIcon: { fontSize: 17 },
  worldText: { fontSize: 13, fontWeight: '800', color: ink },
  animalRow: { flexDirection: 'row', gap: 8 },
  animalTile: { flex: 1, minHeight: 81, paddingVertical: 5, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  fixedTile: { flex: 0, width: 78 },
  compactTile: { minHeight: 65, paddingVertical: 2 },
  selectedTile: { borderColor: '#547367' },
  thumbnail: { width: 48, height: 48, resizeMode: 'contain' },
  compactThumbnail: { width: 38, height: 38 },
  animalLabel: { color: ink, fontSize: 12, fontWeight: '800' },
  check: { position: 'absolute', top: 4, right: 4, backgroundColor: colors.leaf, width: 15, height: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
