import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import { createInitialDemoDatabase } from '../data/demoData';
import { TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase';
import { AppColors, DARK_COLORS, LIGHT_COLORS } from '../theme';
import {
  EmergencyContact,
  LanguageCode,
  NotificationPreferences,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types';
import { generateId } from '../utils/format';

const DEFAULT_NOTIF_PREFS: NotificationPreferences = {
  criticalAlerts: true,
  highPriorityAlerts: true,
  weatherWarnings: true,
  reportStatusUpdates: true,
  rescueUpdates: true,
  volunteerOpportunities: true,
};

interface AppContextValue {
  ready: boolean;
  onboarded: boolean;
  completeOnboarding: () => Promise<void>;
  user: UserProfile | null;
  isDemoMode: boolean;
  colors: AppColors;
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  t: TranslationDictionary;
  largeText: boolean;
  setLargeText: (enabled: boolean) => Promise<void>;
  fontScale: number;
  notifPrefs: NotificationPreferences;
  updateNotifPrefs: (patch: Partial<Omit<NotificationPreferences, 'criticalAlerts'>>) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithDemoRole: (role: UserRole) => Promise<void>;
  registerUser: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  verifyOtpAndSignIn: (params: {
    phone: string;
    code: string;
    fullName?: string;
    role?: UserRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  addEmergencyContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  removeEmergencyContact: (id: string) => Promise<void>;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'full_name' | 'phone' | 'role'>>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [largeText, setLargeTextState] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(DEFAULT_NOTIF_PREFS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [rawOnboarded, rawSession, rawTheme, rawLang, rawLarge, rawNotif] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
            AsyncStorage.getItem(STORAGE_KEYS.SESSION_USER),
            AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE),
            AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
            AsyncStorage.getItem(STORAGE_KEYS.LARGE_TEXT),
            AsyncStorage.getItem(STORAGE_KEYS.NOTIF_PREFS),
          ]);

        if (!mounted) return;
        setOnboarded(rawOnboarded === 'true');
        if (rawTheme === 'light' || rawTheme === 'dark' || rawTheme === 'system') {
          setThemeModeState(rawTheme);
        }
        if (rawLang === 'en' || rawLang === 'ta' || rawLang === 'hi') {
          setLanguageState(rawLang);
        }
        setLargeTextState(rawLarge === 'true');
        if (rawNotif) {
          try {
            const parsed = JSON.parse(rawNotif) as Partial<NotificationPreferences>;
            setNotifPrefs({ ...DEFAULT_NOTIF_PREFS, ...parsed, criticalAlerts: true });
          } catch {
            setNotifPrefs(DEFAULT_NOTIF_PREFS);
          }
        }

        const supabase = getSupabaseClient();
        if (supabase) {
          const { data } = await supabase.auth.getUser();
          if (data.user) {
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('user_id', data.user.id)
              .single();
            if (profile && mounted) {
              setUser(profile as UserProfile);
            }
          }
        } else if (rawSession) {
          try {
            setUser(JSON.parse(rawSession) as UserProfile);
          } catch {
            setUser(null);
          }
        }
      } finally {
        if (mounted) setReady(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const persistUser = async (profile: UserProfile | null) => {
    setUser(profile);
    // Supabase owns the session. Only cache a local profile in demo mode.
    if (getSupabaseClient()) {
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_USER);
      return;
    }
    if (profile) {
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(profile));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION_USER);
    }
  };

  const completeOnboarding = async () => {
    setOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
  };

  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
  };

  const setLanguage = async (lang: LanguageCode) => {
    setLanguageState(lang);
    await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  };

  const setLargeText = async (enabled: boolean) => {
    setLargeTextState(enabled);
    await AsyncStorage.setItem(STORAGE_KEYS.LARGE_TEXT, enabled ? 'true' : 'false');
  };

  const updateNotifPrefs = async (
    patch: Partial<Omit<NotificationPreferences, 'criticalAlerts'>>
  ) => {
    const next: NotificationPreferences = {
      ...notifPrefs,
      ...patch,
      criticalAlerts: true,
    };
    setNotifPrefs(next);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIF_PREFS, JSON.stringify(next));
  };

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
      if (!data.user) return { ok: false, error: 'Authentication failed.' };
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', data.user.id)
        .single();
      await persistUser(
        (profile as UserProfile) || {
          user_id: data.user.id,
          full_name: email.split('@')[0],
          email,
          phone: data.user.phone || '',
          role: 'citizen',
          emergency_contacts: [],
          preferred_language: language,
          created_at: new Date().toISOString(),
        }
      );
      return { ok: true };
    }

    // Demo Mode login: match seeded user or create local session
    const demoUsers = createInitialDemoDatabase().users;
    const match = demoUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (match) {
      await persistUser(match);
      return { ok: true };
    }
    const inferredRole: UserRole = email.toLowerCase().includes('admin')
      ? 'admin'
      : email.toLowerCase().includes('rescue')
      ? 'rescue_team'
      : email.toLowerCase().includes('vol')
      ? 'volunteer'
      : 'citizen';
    await persistUser({
      user_id: generateId('demo-user'),
      full_name: email.split('@')[0].replace(/[._]/g, ' '),
      email: email.trim(),
      phone: '',
      role: inferredRole,
      emergency_contacts: [],
      preferred_language: language,
      created_at: new Date().toISOString(),
    });
    return { ok: true };
  };

  const loginWithDemoRole = async (role: UserRole) => {
    const demoUsers = createInitialDemoDatabase().users;
    const found = demoUsers.find((u) => u.role === role) || demoUsers[0];
    await persistUser(found);
  };

  const registerUser: AppContextValue['registerUser'] = async ({
    fullName,
    email,
    phone,
    password,
    role,
    emergencyContactName,
    emergencyContactPhone,
  }) => {
    const contacts: EmergencyContact[] =
      emergencyContactName && emergencyContactPhone
        ? [
            {
              id: generateId('ec'),
              name: emergencyContactName.trim(),
              relation: 'Emergency Contact',
              phone: emergencyContactPhone.trim(),
            },
          ]
        : [];

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (error) return { ok: false, error: error.message };
      if (!data.user) return { ok: false, error: 'Account could not be created.' };
      // Note: DB trigger enforces role='citizen' for security; admins elevate roles server-side.
      const profile: UserProfile = {
        user_id: data.user.id,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: 'citizen',
        emergency_contacts: contacts,
        preferred_language: language,
        created_at: new Date().toISOString(),
      };
      await supabase
        .from('users')
        .update({ phone: profile.phone, emergency_contacts: contacts })
        .eq('user_id', data.user.id);
      await persistUser(profile);
      return { ok: true };
    }

    const demoProfile: UserProfile = {
      user_id: generateId('demo-user'),
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role,
      emergency_contacts: contacts,
      preferred_language: language,
      created_at: new Date().toISOString(),
    };
    await persistUser(demoProfile);
    return { ok: true };
  };

  const verifyOtpAndSignIn: AppContextValue['verifyOtpAndSignIn'] = async ({
    phone,
    code,
    fullName,
    role,
  }) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: code,
        type: 'sms',
      });
      if (error) return { ok: false, error: error.message };
      if (!data.user) return { ok: false, error: 'Invalid verification code.' };
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', data.user.id)
        .single();
      await persistUser(
        (profile as UserProfile) || {
          user_id: data.user.id,
          full_name: fullName || 'DISCARD User',
          email: data.user.email || '',
          phone,
          role: 'citizen',
          emergency_contacts: [],
          preferred_language: language,
          created_at: new Date().toISOString(),
        }
      );
      return { ok: true };
    }

    if (code.replace(/\D/g, '').length !== 6) {
      return { ok: false, error: 'Please enter a valid 6-digit OTP code (e.g., 123456 in Demo Mode).' };
    }
    await persistUser({
      user_id: generateId('demo-otp'),
      full_name: fullName?.trim() || 'Citizen User',
      email: '',
      phone,
      role: role || 'citizen',
      emergency_contacts: [],
      preferred_language: language,
      created_at: new Date().toISOString(),
    });
    return { ok: true };
  };

  const requestPasswordReset = async (email: string) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) return { ok: false, message: error.message };
      return {
        ok: true,
        message: 'Password reset link sent. Please check your email inbox.',
      };
    }
    return {
      ok: true,
      message:
        'Demo Mode: Password reset emails require Supabase Auth configuration. Use any demo role button to sign in.',
    };
  };

  const logout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    await persistUser(null);
  };

  const addEmergencyContact = async (contact: Omit<EmergencyContact, 'id'>) => {
    if (!user) return;
    const next: UserProfile = {
      ...user,
      emergency_contacts: [...user.emergency_contacts, { ...contact, id: generateId('ec') }],
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase
        .from('users')
        .update({ emergency_contacts: next.emergency_contacts })
        .eq('user_id', user.user_id);
    }
    await persistUser(next);
  };

  const removeEmergencyContact = async (id: string) => {
    if (!user) return;
    const next: UserProfile = {
      ...user,
      emergency_contacts: user.emergency_contacts.filter((c) => c.id !== id),
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase
        .from('users')
        .update({ emergency_contacts: next.emergency_contacts })
        .eq('user_id', user.user_id);
    }
    await persistUser(next);
  };

  const updateUserProfile = async (
    patch: Partial<Pick<UserProfile, 'full_name' | 'phone' | 'role'>>
  ) => {
    if (!user) return;
    const next: UserProfile = { ...user, ...patch };
    const supabase = getSupabaseClient();
    if (supabase) {
      const safePatch: Record<string, unknown> = {};
      if (patch.full_name !== undefined) safePatch.full_name = patch.full_name;
      if (patch.phone !== undefined) safePatch.phone = patch.phone;
      await supabase.from('users').update(safePatch).eq('user_id', user.user_id);
    }
    await persistUser(next);
  };

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const fontScale = largeText ? 1.15 : 1.0;

  const value: AppContextValue = {
      ready,
      onboarded,
      completeOnboarding,
      user,
      isDemoMode: !isSupabaseConfigured,
      colors,
      isDark,
      themeMode,
      setThemeMode,
      language,
      setLanguage,
      t: TRANSLATIONS[language],
      largeText,
      setLargeText,
      fontScale,
      notifPrefs,
      updateNotifPrefs,
      loginWithEmail,
      loginWithDemoRole,
      registerUser,
      verifyOtpAndSignIn,
      requestPasswordReset,
      logout,
      addEmergencyContact,
      removeEmergencyContact,
    updateUserProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
