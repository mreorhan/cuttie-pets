import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Image, StyleSheet, View } from 'react-native';

import type { Animal } from './animals';
import { isRigged, type Piece, type RiggedId, rigs, walkRigs } from './rigs';

const canvas = 600;
const pondArt = require('../assets/scenery/pond.png');
const pondRatio = 650 / 402;
const itinerary = {
  crow: {
    duration: 3600,
    times: [0, .10, .27, .45, .63, .81, .93, 1],
    x: [0, -.04, -.31, -.08, .31, .24, .05, 0],
    y: [0, -.07, -.41, -.68, -.53, -.29, -.04, 0],
    lean: [0, -8, -17, 3, 13, 7, -4, 0],
    size: [1, .98, .86, .78, .80, .89, .98, 1],
    activity: [0, .83, 1, 1, 1, .85, .55, 0],
    visible: [1, 1, 1, 1, 1, 1, 1, 1],
  },
  cat: {
    duration: 3950,
    times: [0, .10, .25, .37, .53, .68, .83, 1],
    x: [0, -.13, -.35, -.34, -.19, .12, .27, 0],
    y: [0, -.015, -.032, -.032, -.019, -.013, -.037, 0],
    lean: [0, -7, -9, 1, 6, 7, 3, 0],
    size: [1, .97, .91, .91, .94, .96, .91, 1],
    activity: [0, .95, .85, .04, .97, .94, .85, 0],
    visible: [1, 1, 1, 1, 1, 1, 1, 1],
  },
  dog: {
    duration: 4750,
    times: [0, .12, .27, .37, .54, .64, .81, 1],
    x: [0, .16, .31, .39, .39, .30, .19, 0],
    y: [0, .043, .135, .303, .303, .16, .071, 0],
    lean: [0, 5, 8, 2, 0, -6, -7, 0],
    size: [1, .90, .68, .31, .31, .65, .84, 1],
    activity: [0, 1, .9, .18, 0, .85, 1, 0],
    visible: [1, 1, 1, 0, 0, 1, 1, 1],
  },
  duck: {
    duration: 5600,
    times: [0, .12, .22, .34, .51, .63, .75, .87, 1],
    x: [-.22, -.24, -.24, -.21, -.02, .15, .23, .07, -.22],
    lean: [0, -7, 8, 5, 0, -2, 1, -8, 0],
    size: [.84, .84, .82, .76, .77, .76, .75, .80, .84],
    activity: [0, .70, 1, .63, .16, .23, .32, .85, 0],
    visible: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
};

type Driver = Animated.AnimatedInterpolation<number> | Animated.AnimatedAddition | Animated.AnimatedMultiplication;

function playCycle(value: Animated.Value, duration: number) {
  const motion = Animated.loop(Animated.timing(value, {
    toValue: 1,
    duration,
    easing: Easing.linear,
    useNativeDriver: true,
    isInteraction: false,
  }));
  motion.start();
  return motion;
}

function useActorMotion(id: RiggedId, enabled: boolean, busy: boolean, sleeping: boolean) {
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [idle] = useState(() => new Animated.Value(0));
  const [step] = useState(() => new Animated.Value(0));
  const [blink] = useState(() => new Animated.Value(0));
  const [travel] = useState(() => new Animated.Value(0));
  const occupied = useRef(busy);
  const movingAllowed = enabled && foreground;

  useEffect(() => {
    const change = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => change.remove();
  }, []);
  useEffect(() => {
    occupied.current = busy;
  }, [busy]);
  useEffect(() => {
    // Declared after the motion effect's cleanup resets the lids, so a sleeping animal keeps its eyes shut.
    if (sleeping) blink.setValue(1);
    else blink.setValue(0);
  }, [sleeping, blink, movingAllowed]);

  useEffect(() => {
    if (!movingAllowed) return;
    const idleMotion = playCycle(idle, id === 'cat' ? 2100 : 2900);
    const stepMotion = playCycle(step, id === 'crow' ? 400 : 510);
    let timer: ReturnType<typeof setTimeout>;
    let blinkAnimation: Animated.CompositeAnimation;
    let route: Animated.CompositeAnimation;
    let stopped = false;

    function blinkOnce() {
      if (stopped) return;
      const lid = (toValue: number, duration: number) => Animated.timing(blink, {
        toValue, duration, useNativeDriver: true, isInteraction: false,
      });
      blinkAnimation = Animated.sequence([lid(1, 70), Animated.delay(55), lid(0, 110)]);
      blinkAnimation.start(({ finished }) => {
        if (finished && !stopped) blinkTimer = setTimeout(blinkOnce, 2400 + Math.random() * 2400);
      });
    }

    function roam() {
      if (stopped) return;
      if (occupied.current) {
        timer = setTimeout(roam, 1350);
        return;
      }
      travel.setValue(0);
      route = Animated.timing(travel, {
        toValue: 1,
        duration: itinerary[id].duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      });
      route.start(({ finished }) => {
        if (finished && !stopped) {
          travel.setValue(0);
          timer = setTimeout(roam, 5600 + Math.random() * 2900);
        }
      });
    }

    let blinkTimer = setTimeout(blinkOnce, 1250);
    timer = setTimeout(roam, 3150);
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(blinkTimer);
      blinkAnimation?.stop();
      route?.stop();
      idleMotion.stop();
      stepMotion.stop();
      [idle, step, blink, travel].forEach((value) => value.setValue(0));
    };
  }, [id, idle, step, blink, travel, movingAllowed]);

  return { idle, step, blink, travel };
}

type Joints = ReturnType<typeof jointMotion>;

function jointMotion(id: RiggedId, idle: Animated.Value, step: Animated.Value, effort: Driver, submerged: Driver) {
  const drift = idle.interpolate({ inputRange: [0, .25, .5, .75, 1], outputRange: [0, 1, 0, -1, 0] });
  const twitch = idle.interpolate({ inputRange: [0, .48, .57, .64, .72, 1], outputRange: [0, 0, 1, -.25, 0, 0] });
  const stroke = step.interpolate({ inputRange: [0, .23, .54, .80, 1], outputRange: [0, 1, 0, -.66, 0] });
  const tilt = Animated.multiply(stroke, effort);
  const wing = Animated.add(Animated.multiply(drift, 4), Animated.multiply(tilt, id === 'crow' ? 55 : 32));
  const leftLift = step.interpolate({ inputRange: [0, .16, .38, .50, 1], outputRange: [0, 1, .64, 0, 0] });
  const rightLift = step.interpolate({ inputRange: [0, .50, .66, .88, 1], outputRange: [0, 0, 1, .64, 0] });
  const stringAngle = (angle: Driver) => angle.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] });
  return {
    wing: { rotate: stringAngle(wing), scaleX: Animated.add(1, Animated.multiply(effort, id === 'crow' ? .12 : .04)) },
    tail: { rotate: stringAngle(Animated.add(Animated.multiply(drift, id === 'cat' ? 17 : -12), Animated.multiply(tilt, 8))) },
    leftEar: { rotate: stringAngle(Animated.add(Animated.multiply(twitch, -5), Animated.multiply(tilt, -3))) },
    rightEar: { rotate: stringAngle(Animated.add(Animated.multiply(twitch, 6), Animated.multiply(tilt, 3))) },
    leftPaw: { rotate: stringAngle(Animated.multiply(tilt, -13)), lift: Animated.multiply(leftLift, effort) },
    rightPaw: { rotate: stringAngle(Animated.multiply(tilt, 13)), lift: Animated.multiply(rightLift, effort) },
    walkA: { rotate: stringAngle(Animated.multiply(tilt, -22)), lift: Animated.multiply(leftLift, effort) },
    walkB: { rotate: stringAngle(Animated.multiply(tilt, 22)), lift: Animated.multiply(rightLift, effort) },
    birdFeet: {
      rotate: stringAngle(Animated.multiply(effort, id === 'crow' ? 15 : -10)),
      lift: Animated.multiply(effort, id === 'crow' ? .45 : .24),
      opacity: id === 'duck' ? submerged.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1,
    },
  };
}

function RigPiece({ part, unit, joints, onReady }: { part: Piece; unit: number; joints: Joints; onReady?: () => void }) {
  const [x, y, width, height] = part.box;
  const joint = joints[part.motion];
  return (
    <Animated.Image
      source={part.source}
      onLoad={onReady}
      fadeDuration={0}
      style={{
        position: 'absolute',
        left: x * unit,
        top: y * unit,
        width: width * unit,
        height: height * unit,
        opacity: 'opacity' in joint ? joint.opacity : 1,
        transformOrigin: [(part.pivot[0] - x) * unit, (part.pivot[1] - y) * unit, 0],
        transform: [
          { translateY: 'lift' in joint ? Animated.multiply(joint.lift, -28 * unit) : 0 },
          { rotate: joint.rotate },
          { scaleX: 'scaleX' in joint ? joint.scaleX : 1 },
        ],
      }}
    />
  );
}

function WalkingProfile({ id, size, travel, visibility, joints }: {
  id: 'cat' | 'dog';
  size: number;
  travel: Animated.Value;
  visibility: Driver | number;
  joints: Joints;
}) {
  const rig = walkRigs[id];
  const direction = id === 'cat'
    ? travel.interpolate({ inputRange: [0, .35, .42, .82, .88, 1], outputRange: [-1, -1, 1, 1, -1, -1] })
    : travel.interpolate({ inputRange: [0, .46, .57, 1], outputRange: [1, 1, -1, -1] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: visibility, transform: [{ translateY: size * .105 }, { scaleX: direction }] }]}>
      {rig.pieces.map((part, index) => <RigPiece key={index} part={part} unit={size / canvas} joints={joints} />)}
      <Image source={rig.body} fadeDuration={0} style={styles.fullImage} />
    </Animated.View>
  );
}

function PondSurface({ width, height, bottom, duckX, submerged, travel }: {
  width: number;
  height: number;
  bottom: number;
  duckX: Driver;
  submerged: Driver;
  travel: Animated.Value;
}) {
  const wake = travel.interpolate({
    inputRange: [0, .27, .34, .47, .58, .69, .77, 1],
    outputRange: [.4, .4, 1.15, .78, 1.04, .82, 1.16, 1.16],
  });

  return (
    <View style={{ position: 'absolute', left: '50%', marginLeft: -width / 2, bottom, width, height }}>
      <Animated.View style={[styles.ripple, {
        opacity: Animated.multiply(submerged, .72),
        transform: [{ translateX: duckX }, { scaleX: wake }],
      }]} />
      <View style={{ position: 'absolute', width, height: height * .23, bottom: 0, overflow: 'hidden' }}>
        <Image source={pondArt} style={{ position: 'absolute', width, height, bottom: 0 }} fadeDuration={0} />
      </View>
    </View>
  );
}

function isBehindBody({ motion }: Piece) {
  return motion === 'tail' || motion === 'birdFeet' || motion === 'leftEar' || motion === 'rightEar';
}

type ActorProps = {
  animal: Animal;
  size: number;
  availableWidth: number;
  availableLift: number;
  reduced: boolean;
  busy: boolean;
  sleeping?: boolean;
  gesture: Animated.Value;
  /** 0–1 mouth opening while the animal speaks; the simple actor turns it into a squash-and-stretch. */
  talk?: Animated.AnimatedInterpolation<number>;
  children: ReactNode;
};

/** Rigged animals get skeletal animation; any other animal gets the simple actor. */
export function AnimalActor(props: ActorProps) {
  const { id } = props.animal;
  if (isRigged(id)) return <RiggedActor {...props} id={id} />;
  return <SimpleActor {...props} />;
}

function SimpleActor({ animal, size, reduced, busy, sleeping = false, gesture, talk, children }: ActorProps) {
  const [idle] = useState(() => new Animated.Value(0));
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const moving = !reduced && foreground;

  useEffect(() => {
    const change = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => change.remove();
  }, []);
  useEffect(() => {
    if (!moving) return;
    const motion = playCycle(idle, sleeping ? 4200 : 2600);
    return () => {
      motion.stop();
      idle.setValue(0);
    };
  }, [idle, moving, sleeping]);

  const breathing = idle.interpolate({ inputRange: [0, .5, 1], outputRange: [1, sleeping ? 1.03 : 1.017, 1] });
  const bob = busy || sleeping
    ? 0
    : idle.interpolate({ inputRange: [0, .25, .5, .75, 1], outputRange: [0, -size * .018, 0, -size * .01, 0] });
  const reactionTilt = gesture.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '4deg'] });
  // Pack drawings have padding under the feet; move them down so they stand on the shadow like the meadow animals.
  const drop = animal.feet ? Math.max(0, 0.97 - animal.feet) * size : 0;
  const stretch = talk ? talk.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) : 1;
  const squash = talk ? talk.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) : 1;

  return (
    <>
      <View style={[styles.shadow, { width: size * .53, height: size * .065, bottom: size * .014, alignSelf: 'center' }]} />
      <Animated.View style={{ width: size, height: size, transform: [{ translateY: drop }, { translateY: bob }] }}>
        <Animated.View style={[styles.fullImage, {
          transformOrigin: 'center 79%',
          transform: [{ scaleY: Animated.multiply(breathing, stretch) }, { scaleX: squash }, { rotate: reactionTilt }],
        }]}>
          <Image source={animal.art} fadeDuration={0} resizeMode="contain" style={styles.fullImage} />
          {children}
        </Animated.View>
      </Animated.View>
    </>
  );
}

function RiggedActor({ id, animal, size, availableWidth, availableLift, reduced, busy, sleeping = false, gesture, children }: ActorProps & { id: RiggedId }) {
  const { idle, step, blink, travel } = useActorMotion(id, !reduced && !sleeping, busy, sleeping);
  const route = itinerary[id];
  const walk = travel.interpolate({ inputRange: route.times, outputRange: route.activity });
  const submerged = travel.interpolate({
    inputRange: [0, .28, .35, .75, .83, 1], outputRange: [0, 0, 1, 1, 0, 0],
  });
  const get = (values: number[]) => travel.interpolate({ inputRange: route.times, outputRange: values });
  const joints = jointMotion(id, idle, step, walk, submerged);
  const rig = rigs[id];
  const [rigReady, setRigReady] = useState(false);
  const loadedLayers = useRef(new Set<string>());
  function markLayerLoaded(layer: string) {
    loadedLayers.current.add(layer);
    if (loadedLayers.current.size === rig.pieces.length + 1) setRigReady(true);
  }

  const [eyeX, eyeY, eyeWidth, eyeHeight] = rig.blink.box;
  const wing = rig.pieces.find((part) => part.motion === 'wing');
  const unit = size / canvas;
  const strideWidth = Math.min(size, Math.max(size * .65, (availableWidth - size) * 1.6));
  const pondWidth = Math.min(availableWidth * .91, size * 1.35);
  const pondHeight = pondWidth / pondRatio;
  const pondBottom = -size * .027;
  const pondTop = size - pondHeight - pondBottom;
  const shore = Math.max(-Math.max(availableLift, size * .21), pondTop + pondHeight * .19 - size * .89);
  const afloat = pondTop + pondHeight * .68 - size * .75;
  const x = get(route.x.map((value) => value * (id === 'duck' ? pondWidth : strideWidth)));
  const y = id === 'duck'
    ? get([shore, shore + size * .055, shore - size * .11, afloat, afloat + size * .008,
      afloat - size * .021, afloat - size * .018, shore - size * .11, shore])
    : get(itinerary[id].y.map((value) => value * (id === 'crow' ? Math.min(size, availableLift / .68) : size)));
  const steps = Animated.multiply(
    step.interpolate({ inputRange: [0, .25, .5, .75, 1], outputRange: [0, -1, 0, -1, 0] }),
    Animated.multiply(walk, id === 'dog' || id === 'cat' ? size * .024 : 0),
  );
  const bank = get(route.lean).interpolate({ inputRange: [-30, 30], outputRange: ['-30deg', '30deg'] });
  const breathing = idle.interpolate({ inputRange: [0, .5, 1], outputRange: [1, 1.017, 1] });
  const profile = busy || reduced || sleeping
    ? 0
    : id === 'cat'
      ? travel.interpolate({
        inputRange: [0, .02, .10, .27, .34, .42, .50, .76, .82, .89, .94, 1],
        outputRange: [0, 0, 1, 1, 0, 0, 1, 1, 0, .85, .7, 0],
      })
      : id === 'dog'
        ? travel.interpolate({
          inputRange: [0, .02, .10, .85, .94, 1],
          outputRange: [0, 0, 1, 1, .75, 0],
        })
        : 0;

  const profileOpacity = typeof profile === 'number'
    ? profile
    : profile.interpolate({ inputRange: [0, .49, .50, 1], outputRange: [0, 0, 1, 1] });
  const frontOpacity = typeof profile === 'number'
    ? 1
    : profile.interpolate({ inputRange: [0, .49, .50, 1], outputRange: [1, 1, 0, 0] });
  const turnWidth = typeof profile === 'number'
    ? 1
    : profile.interpolate({ inputRange: [0, .46, .55, 1], outputRange: [1, .83, .87, 1] });
  const reactionTilt = gesture.interpolate({ inputRange: [0, 1], outputRange: ['0deg', id === 'cat' ? '-4deg' : '4deg'] });

  return (
    <>
      {id === 'dog' && (
        <Image source={require('../assets/scenery/doghouse.png')} fadeDuration={0} resizeMode="contain" style={{
          position: 'absolute', left: '50%', marginLeft: strideWidth * .39 - size * .355, bottom: size * .005,
          width: size * .71, height: size * .68,
        }} />
      )}
      {id === 'duck' && (
        <Image source={pondArt} fadeDuration={0} style={{
          position: 'absolute', left: '50%', marginLeft: -pondWidth / 2, bottom: pondBottom,
          width: pondWidth, height: pondHeight,
        }} />
      )}
      {id !== 'duck' && (
        <Animated.View style={[styles.shadow, {
          width: size * .53, height: size * .065, bottom: size * .014,
          opacity: Animated.multiply(get(route.visible), get(route.size)),
          transform: [{ translateX: x }, { scale: get(route.size) }],
        }]} />
      )}
      <Animated.View style={{
        width: size, height: size,
        opacity: busy && id === 'dog' ? 1 : get(route.visible),
        transform: [{ translateX: x }, { translateY: Animated.add(y, steps) }, { rotate: bank }, { scale: get(route.size) }, { scaleX: turnWidth }],
      }}>
        <Animated.View style={[styles.fullImage, {
          opacity: frontOpacity,
          transformOrigin: 'center 79%',
          transform: [{ scaleY: breathing }, { rotate: reactionTilt }],
        }]}>
          {!rigReady && <Image source={animal.art} fadeDuration={0} style={[StyleSheet.absoluteFill, styles.fullImage]} />}
          <View style={[StyleSheet.absoluteFill, { opacity: rigReady ? 1 : 0 }]}>
            {id === 'crow' && wing && (
              <Animated.View style={[StyleSheet.absoluteFill, {
                opacity: walk.interpolate({ inputRange: [0, .05, .14, 1], outputRange: [0, 0, 1, 1] }),
                transform: [{ translateX: size * .12 }, { scaleX: -1 }],
              }]}>
                <RigPiece part={wing} unit={unit} joints={joints} />
              </Animated.View>
            )}
            {rig.pieces.filter(isBehindBody).map((part) => (
              <RigPiece key={part.motion} part={part} unit={unit} joints={joints} onReady={() => markLayerLoaded(part.motion)} />
            ))}
            <Image source={rig.body} fadeDuration={0} style={styles.fullImage} onLoad={() => markLayerLoaded('body')} />
            {rig.pieces.filter((part) => !isBehindBody(part)).map((part) => (
              <RigPiece key={part.motion} part={part} unit={unit} joints={joints} onReady={() => markLayerLoaded(part.motion)} />
            ))}
            <Animated.Image source={rig.blink.source} fadeDuration={0} style={{
              position: 'absolute', left: eyeX * unit, top: eyeY * unit, width: eyeWidth * unit, height: eyeHeight * unit,
              opacity: blink.interpolate({ inputRange: [0, .13, .92, 1], outputRange: [0, 0, 1, 1] }),
            }} />
          </View>
          {children}
        </Animated.View>
        {(id === 'cat' || id === 'dog') && (
          <WalkingProfile id={id} size={size} travel={travel} visibility={profileOpacity} joints={joints} />
        )}
      </Animated.View>
      {id === 'duck' && (
        <PondSurface width={pondWidth} height={pondHeight} bottom={pondBottom}
          duckX={x} submerged={submerged} travel={travel} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  fullImage: { width: '100%', height: '100%' },
  shadow: { position: 'absolute', backgroundColor: '#46683A42', borderRadius: 100 },
  ripple: { position: 'absolute', top: '61%', left: '33%', width: '34%', height: '16%', borderWidth: 2, borderColor: '#EDFFFB', borderRadius: 100 },
});
