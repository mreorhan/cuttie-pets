import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Haptics are a nicety: never let a missing Taptic Engine or Low Power Mode throw.
const ignore = () => {};

export const feedback = {
  tap() {
    if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Virtual_Key).catch(ignore);
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore);
  },
  success() {
    if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(ignore);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore);
  },
  nope() {
    if (Platform.OS === 'android') Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Reject).catch(ignore);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore);
  },
};
