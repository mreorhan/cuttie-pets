import { Image, StyleSheet, Text, View } from 'react-native';

import type { World } from '../../worlds';

const decorSpots = [
  { left: '5%', bottom: '45%', size: 38 },
  { right: '7%', bottom: '47%', size: 32 },
  { left: '9%', bottom: '17%', size: 26 },
  { right: '10%', bottom: '19%', size: 26 },
] as const;

/**
 * The stage behind the animal. A world with a painted `background` shows it;
 * the others get a simple drawn landscape (sky, sun, hill and a few props) in
 * the world's colours until their own painting exists.
 */
export function WorldBackdrop({ world }: { world: World }) {
  if (world.background) {
    return <Image source={world.background} resizeMode="stretch" style={styles.fill} fadeDuration={0} />;
  }

  return (
    <View style={[styles.fill, { backgroundColor: world.sky }]}>
      {world.sun && <View style={[styles.sun, { backgroundColor: world.sun }]} />}
      <View style={[styles.hill, styles.horizon, { backgroundColor: world.horizon }]} />
      <View style={[styles.hill, { backgroundColor: world.ground }]} />
      {world.decor.map((icon, index) => {
        const { size, ...spot } = decorSpots[index % decorSpots.length];
        return (
          <Text key={index} allowFontScaling={false} style={[styles.decor, spot, { fontSize: size }]}>
            {icon}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  sun: { position: 'absolute', top: '17%', right: '14%', width: 58, height: 58, borderRadius: 29, opacity: 0.9 },
  hill: { position: 'absolute', left: '-25%', width: '150%', height: '78%', bottom: '-36%', borderRadius: 9999 },
  horizon: { bottom: '-30%' },
  decor: { position: 'absolute' },
});
