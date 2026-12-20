import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DataModeInfo } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';
const weatherApiKey = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY?.trim() || '';
const easProjectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project')
);

export const isWeatherConfigured = Boolean(weatherApiKey);
export const isPushConfigured = Boolean(easProjectId);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

export function getSupabaseClient(): SupabaseClient | null {
  return client;
}

export function getDataModeInfo(): DataModeInfo {
  if (isSupabaseConfigured) {
    return {
      mode: 'supabase',
      supabaseConfigured: true,
      weatherConfigured: isWeatherConfigured,
      pushConfigured: isPushConfigured,
      message: 'Connected to Supabase backend. Authenticated requests sync to PostgreSQL.',
    };
  }
  return {
    mode: 'demo',
    supabaseConfigured: false,
    weatherConfigured: isWeatherConfigured,
    pushConfigured: isPushConfigured,
    message:
      'Running in DEMO MODE with local AsyncStorage persistence. Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env to enable live backend sync.',
  };
}
