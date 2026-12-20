import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';

type TabIconName =
  | 'home-outline'
  | 'map-marker-alert'
  | 'bullhorn-outline'
  | 'bell-outline'
  | 'account-outline';

const TAB_ICONS: Record<string, TabIconName> = {
  home: 'home-outline',
  map: 'map-marker-alert',
  report: 'bullhorn-outline',
  alerts: 'bell-outline',
  profile: 'account-outline',
};

export default function TabLayout() {
  const { colors, t } = useApp();

  const renderIcon = (name: string, color: unknown, size: number) => (
    <MaterialCommunityIcons
      name={TAB_ICONS[name] || 'circle'}
      size={size}
      color={typeof color === 'string' ? color : colors.textMuted}
    />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: 4,
          height: 62,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t.tabs.home,
          tabBarIcon: ({ color, size }) => renderIcon('home', color, size),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: t.tabs.map,
          tabBarIcon: ({ color, size }) => renderIcon('map', color, size),
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: t.tabs.report,
          tabBarIcon: ({ color, size }) => renderIcon('report', color, size),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: t.tabs.alerts,
          tabBarIcon: ({ color, size }) => renderIcon('alerts', color, size),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t.tabs.profile,
          tabBarIcon: ({ color, size }) => renderIcon('profile', color, size),
        }}
      />
    </Tabs>
  );
}
