import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { getSupabaseClient, isPushConfigured } from './supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface PushSetupResult {
  granted: boolean;
  token?: string;
  mode: 'fcm_ready' | 'local_only' | 'denied' | 'web_unsupported';
  message: string;
}

export async function registerForPushNotificationsAsync(userId?: string): Promise<PushSetupResult> {
  if (Platform.OS === 'web') {
    return {
      granted: false,
      mode: 'web_unsupported',
      message: 'Remote push notifications require a physical Android/iOS device build.',
    };
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('critical-alerts', {
        name: 'Critical Disaster Alerts',
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 400, 200, 400],
        lightColor: '#E53935',
        bypassDnd: true,
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing.status;
    if (finalStatus !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }

    if (finalStatus !== 'granted') {
      return {
        granted: false,
        mode: 'denied',
        message: 'Notification permission denied. Enable alerts in device settings.',
      };
    }

    if (!Device.isDevice || !isPushConfigured) {
      return {
        granted: true,
        mode: 'local_only',
        message:
          'Local notifications enabled. Remote FCM push requires a physical device and EXPO_PUBLIC_EAS_PROJECT_ID.',
      };
    }

    const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenData.data;

    const supabase = getSupabaseClient();
    if (supabase && userId) {
      await supabase.from('push_tokens').upsert({
        user_id: userId,
        token,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        updated_at: new Date().toISOString(),
      });
    }

    return {
      granted: true,
      token,
      mode: 'fcm_ready',
      message: 'Remote push notifications registered successfully.',
    };
  } catch (err) {
    return {
      granted: false,
      mode: 'local_only',
      message:
        err instanceof Error
          ? `Local notifications only: ${err.message}`
          : 'Remote push unavailable; local alerts only.',
    };
  }
}

export async function scheduleLocalEmergencyNotification(
  title: string,
  body: string
): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null,
    });
    return true;
  } catch {
    return false;
  }
}
